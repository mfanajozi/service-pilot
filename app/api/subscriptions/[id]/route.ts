import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { subscriptions, tenants, plans } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import type { BillingCycle, SubscriptionStatus } from "@/db/schema";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (session?.user?.role !== "super_admin")
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;

  const [row] = await db
    .select({
      id: subscriptions.id,
      billingCycle: subscriptions.billingCycle,
      status: subscriptions.status,
      currentPeriodStart: subscriptions.currentPeriodStart,
      currentPeriodEnd: subscriptions.currentPeriodEnd,
      trialEndsAt: subscriptions.trialEndsAt,
      adminNotes: subscriptions.adminNotes,
      createdAt: subscriptions.createdAt,
      tenant: {
        id: tenants.id,
        name: tenants.name,
        slug: tenants.slug,
        businessEmail: tenants.businessEmail,
        businessPhone: tenants.businessPhone,
        businessAddress: tenants.businessAddress,
        vatNumber: tenants.vatNumber,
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
    .where(eq(subscriptions.id, id))
    .limit(1);

  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(row);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Tenants can only change plan/cycle; super_admin can change anything including status & notes
  const isSuperAdmin = session.user.role === "super_admin";
  const isPlatformUser = isSuperAdmin || session.user.role === "platform_manager";

  const { id } = await params;
  const body = await req.json();

  const now = new Date();
  const update: Record<string, unknown> = { updatedAt: now };

  if (body.planId) update.planId = body.planId;
  if (body.billingCycle) {
    update.billingCycle = body.billingCycle as BillingCycle;
    // Recalculate period end on cycle change
    update.currentPeriodStart = now;
    update.currentPeriodEnd = body.billingCycle === "annual"
      ? new Date(now.getFullYear() + 1, now.getMonth(), now.getDate())
      : new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());
  }

  if (isPlatformUser) {
    if (body.status) update.status = body.status as SubscriptionStatus;
    if (body.adminNotes !== undefined) update.adminNotes = body.adminNotes;
    if (body.status === "cancelled") update.cancelledAt = now;
  }

  const [updated] = await db
    .update(subscriptions)
    .set(update)
    .where(eq(subscriptions.id, id))
    .returning();

  if (!updated) return NextResponse.json({ error: "Subscription not found" }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (session?.user?.role !== "super_admin")
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  await db
    .update(subscriptions)
    .set({ status: "cancelled", cancelledAt: new Date(), updatedAt: new Date() })
    .where(eq(subscriptions.id, id));

  return NextResponse.json({ success: true });
}
