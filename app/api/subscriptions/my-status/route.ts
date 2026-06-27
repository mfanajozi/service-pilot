import { NextResponse } from "next/server";
import { db } from "@/db";
import { subscriptions, tenants, plans } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user?.tenantId)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const tenantId = session.user.tenantId;

  const [sub] = await db
    .select({
      id: subscriptions.id,
      status: subscriptions.status,
      billingCycle: subscriptions.billingCycle,
      trialEndsAt: subscriptions.trialEndsAt,
      currentPeriodStart: subscriptions.currentPeriodStart,
      currentPeriodEnd: subscriptions.currentPeriodEnd,
      plan: { name: plans.name, slug: plans.slug },
    })
    .from(subscriptions)
    .innerJoin(plans, eq(subscriptions.planId, plans.id))
    .where(eq(subscriptions.tenantId, tenantId))
    .limit(1);

  if (!sub) return NextResponse.json(null);

  const now = new Date();
  let { status } = sub;

  // Auto-suspend: trial expired
  if (status === "trial" && sub.trialEndsAt && now > sub.trialEndsAt) {
    await db.update(subscriptions).set({ status: "suspended", updatedAt: now }).where(eq(subscriptions.id, sub.id));
    await db.update(tenants).set({ status: "suspended", updatedAt: now }).where(eq(tenants.id, tenantId));
    status = "suspended";
  }

  // Auto-suspend: billing period ended past grace period
  if ((status === "active" || status === "past_due") && sub.currentPeriodEnd) {
    const graceEnd = new Date(sub.currentPeriodEnd.getTime() + 3 * 86400000);
    if (now > graceEnd) {
      await db.update(subscriptions).set({ status: "suspended", updatedAt: now }).where(eq(subscriptions.id, sub.id));
      await db.update(tenants).set({ status: "suspended", updatedAt: now }).where(eq(tenants.id, tenantId));
      status = "suspended";
    } else if (now > sub.currentPeriodEnd && status === "active") {
      await db.update(subscriptions).set({ status: "past_due", updatedAt: now }).where(eq(subscriptions.id, sub.id));
      status = "past_due";
    }
  }

  // Compute flags for banner display
  const expiryDate = status === "trial" ? sub.trialEndsAt : sub.currentPeriodEnd;
  const daysUntilExpiry = expiryDate
    ? Math.ceil((expiryDate.getTime() - now.getTime()) / 86400000)
    : null;

  const graceEnd = sub.currentPeriodEnd
    ? new Date(sub.currentPeriodEnd.getTime() + 3 * 86400000)
    : null;
  const daysUntilGraceEnd = graceEnd
    ? Math.ceil((graceEnd.getTime() - now.getTime()) / 86400000)
    : null;

  return NextResponse.json({
    ...sub,
    status,
    daysUntilExpiry,
    daysUntilGraceEnd,
    expiryDate: expiryDate?.toISOString() ?? null,
    graceEndDate: graceEnd?.toISOString() ?? null,
  });
}
