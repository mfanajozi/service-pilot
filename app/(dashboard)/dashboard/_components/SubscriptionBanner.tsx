import { auth } from "@/auth";
import { db } from "@/db";
import { subscriptions, tenants, plans } from "@/db/schema";
import { eq } from "drizzle-orm";
import Link from "next/link";

export async function SubscriptionBanner() {
  const session = await auth();
  if (!session?.user?.tenantId || session.user.role === "super_admin") return null;

  const tenantId = session.user.tenantId;

  const [sub] = await db
    .select({
      id: subscriptions.id,
      status: subscriptions.status,
      trialEndsAt: subscriptions.trialEndsAt,
      currentPeriodEnd: subscriptions.currentPeriodEnd,
      planName: plans.name,
    })
    .from(subscriptions)
    .innerJoin(plans, eq(subscriptions.planId, plans.id))
    .where(eq(subscriptions.tenantId, tenantId))
    .limit(1);

  if (!sub) return null;

  const now = new Date();
  let { status } = sub;

  // Auto-suspend: trial expired
  if (status === "trial" && sub.trialEndsAt && now > sub.trialEndsAt) {
    await db
      .update(subscriptions)
      .set({ status: "suspended", updatedAt: now })
      .where(eq(subscriptions.id, sub.id));
    await db
      .update(tenants)
      .set({ status: "suspended", updatedAt: now })
      .where(eq(tenants.id, tenantId));
    status = "suspended";
  }

  // Auto-suspend: billing period lapsed + grace period
  if ((status === "active" || status === "past_due") && sub.currentPeriodEnd) {
    const graceEnd = new Date(sub.currentPeriodEnd.getTime() + 3 * 86400000);
    if (now > graceEnd) {
      await db
        .update(subscriptions)
        .set({ status: "suspended", updatedAt: now })
        .where(eq(subscriptions.id, sub.id));
      await db
        .update(tenants)
        .set({ status: "suspended", updatedAt: now })
        .where(eq(tenants.id, tenantId));
      status = "suspended";
    } else if (now > sub.currentPeriodEnd && status === "active") {
      await db
        .update(subscriptions)
        .set({ status: "past_due", updatedAt: now })
        .where(eq(subscriptions.id, sub.id));
      status = "past_due";
    }
  }

  // Determine expiry reference date
  const expiryDate = status === "trial" ? sub.trialEndsAt : sub.currentPeriodEnd;
  const daysLeft = expiryDate
    ? Math.ceil((expiryDate.getTime() - now.getTime()) / 86400000)
    : null;

  const graceEnd = sub.currentPeriodEnd
    ? new Date(sub.currentPeriodEnd.getTime() + 3 * 86400000)
    : null;
  const graceLeft = graceEnd
    ? Math.ceil((graceEnd.getTime() - now.getTime()) / 86400000)
    : null;

  if (status === "suspended") {
    return (
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-xl">
        <span className="text-red-500 text-lg hidden sm:block">⚠️</span>
        <div className="flex-1">
          <p className="text-sm font-semibold text-red-700">⚠️ Account Suspended</p>
          <p className="text-xs text-red-600 mt-0.5">
            Your subscription has been suspended due to non-payment. Please contact support to restore access.
          </p>
        </div>
        <Link
          href="/dashboard/billing"
          className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          Manage Billing
        </Link>
      </div>
    );
  }

  if (status === "past_due" && graceLeft !== null) {
    return (
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-3 bg-orange-50 border border-orange-200 rounded-xl">
        <span className="text-orange-500 text-lg">⏰</span>
        <div className="flex-1">
          <p className="text-sm font-semibold text-orange-700">Payment Overdue — Grace Period</p>
          <p className="text-xs text-orange-600 mt-0.5">
            Your subscription period has ended. You have {graceLeft} day{graceLeft !== 1 ? "s" : ""} remaining in your grace period before your account is suspended.
          </p>
        </div>
        <Link
          href="/dashboard/billing"
          className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-orange-500 text-white hover:bg-orange-600 transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          Update Payment
        </Link>
      </div>
    );
  }

  if (daysLeft !== null && daysLeft <= 7 && daysLeft > 0) {
    const isTrial = status === "trial";
    return (
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl">
        <span className="text-amber-500 text-lg">🔔</span>
        <div className="flex-1">
          <p className="text-sm font-semibold text-amber-800">
            {isTrial ? "Trial Ending Soon" : "Subscription Renewing Soon"}
          </p>
          <p className="text-xs text-amber-700 mt-0.5">
            {isTrial
              ? `Your free trial ends in ${daysLeft} day${daysLeft !== 1 ? "s" : ""}. Upgrade to keep your account active.`
              : `Your ${sub.planName} subscription renews in ${daysLeft} day${daysLeft !== 1 ? "s" : ""}. Ensure your payment is up to date.`}
          </p>
        </div>
        <Link
          href="/dashboard/billing"
          className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-amber-500 text-white hover:bg-amber-600 transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          {isTrial ? "Upgrade Now" : "View Billing"}
        </Link>
      </div>
    );
  }

  return null;
}
