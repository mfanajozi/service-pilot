import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { subscriptions, tenants, plans } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import type { BillingCycle, SubscriptionStatus } from "@/db/schema";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const isSuperAdmin = session.user.role === "super_admin";

  const rows = await db
    .select({
      id: subscriptions.id,
      billingCycle: subscriptions.billingCycle,
      status: subscriptions.status,
      currentPeriodStart: subscriptions.currentPeriodStart,
      currentPeriodEnd: subscriptions.currentPeriodEnd,
      trialEndsAt: subscriptions.trialEndsAt,
      adminNotes: subscriptions.adminNotes,
      cancelledAt: subscriptions.cancelledAt,
      updatedAt: subscriptions.updatedAt,
      tenant: {
        id: tenants.id,
        name: tenants.name,
        slug: tenants.slug,
        status: tenants.status,
      },
      plan: {
        id: plans.id,
        name: plans.name,
        slug: plans.slug,
        monthlyPriceCents: plans.monthlyPriceCents,
        annualPriceCents: plans.annualPriceCents,
      },
    })
    .from(subscriptions)
    .innerJoin(tenants, eq(subscriptions.tenantId, tenants.id))
    .innerJoin(plans, eq(subscriptions.planId, plans.id))
    .orderBy(subscriptions.createdAt);

  // Tenants can only see their own subscription
  if (!isSuperAdmin) {
    const tenantId = session.user.tenantId;
    return NextResponse.json(rows.filter((r) => r.tenant.id === tenantId));
  }

  return NextResponse.json(rows);
}

const isPlatformUser = (role?: string) =>
  role === "super_admin" || role === "platform_manager";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!isPlatformUser(session?.user?.role))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { tenantId, planId, billingCycle, status, adminNotes } = await req.json();
  if (!tenantId || !planId)
    return NextResponse.json({ error: "tenantId and planId required" }, { status: 400 });

  const now = new Date();
  const periodEnd = billingCycle === "annual"
    ? new Date(now.getFullYear() + 1, now.getMonth(), now.getDate())
    : new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());

  const [sub] = await db
    .insert(subscriptions)
    .values({
      tenantId,
      planId,
      billingCycle: (billingCycle as BillingCycle) ?? "monthly",
      status: (status as SubscriptionStatus) ?? "trial",
      currentPeriodStart: now,
      currentPeriodEnd: periodEnd,
      trialEndsAt: status === "trial" ? new Date(now.getTime() + 14 * 86400000) : null,
      adminNotes: adminNotes ?? null,
    })
    .returning();

  return NextResponse.json(sub, { status: 201 });
}
