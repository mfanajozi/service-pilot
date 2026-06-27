"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import type { Plan } from "@/db/schema";

interface SubRow {
  id: string;
  billingCycle: "monthly" | "annual";
  status: "trial" | "active" | "past_due" | "cancelled";
  currentPeriodEnd: string | null;
  trialEndsAt: string | null;
  plan: { id: string; name: string; slug: string; monthlyPriceCents: number; annualPriceCents: number };
  tenant: { id: string; name: string };
}

const statusLabel: Record<string, string> = {
  active: "Active",
  trial: "Trial",
  past_due: "Payment overdue",
  cancelled: "Cancelled",
};
const statusStyle: Record<string, string> = {
  active:    "bg-[#10B981]/10 text-[#10B981]",
  trial:     "bg-[#F59E0B]/10 text-[#F59E0B]",
  past_due:  "bg-red-100 text-red-600",
  cancelled: "bg-[#94A3B8]/10 text-[#94A3B8]",
};

const fmt = (cents: number) =>
  `R${(cents / 100).toLocaleString("en-ZA", { minimumFractionDigits: 0 })}`;

export default function BillingPage() {
  const { data: session } = useSession();
  const [sub, setSub] = useState<SubRow | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [cycle, setCycle] = useState<"monthly" | "annual">("monthly");
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/subscriptions").then((r) => r.json()),
      fetch("/api/plans").then((r) => r.json()),
    ]).then(([subs, ps]) => {
      const tenantSub = subs.find((s: SubRow) => s.tenant.id === session?.user?.tenantId);
      setSub(tenantSub ?? null);
      if (tenantSub) setCycle(tenantSub.billingCycle);
      setPlans(ps.filter((p: Plan) => p.isActive && !p.isCustom));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [session]);

  const changePlan = async (planId: string) => {
    if (!sub) return;
    setUpdating(true);
    setMessage(null);
    const res = await fetch(`/api/subscriptions/${sub.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planId, billingCycle: cycle }),
    });
    setUpdating(false);
    if (res.ok) {
      const updated = await res.json();
      const newPlan = plans.find((p) => p.id === updated.planId);
      if (newPlan) setSub((s) => s ? { ...s, ...updated, plan: { ...newPlan, monthlyPriceCents: newPlan.monthlyPriceCents, annualPriceCents: newPlan.annualPriceCents }, tenant: s.tenant } : s);
      setMessage({ type: "success", text: "Plan updated successfully." });
    } else {
      setMessage({ type: "error", text: "Failed to update plan. Please try again." });
    }
  };

  const changeCycle = async (newCycle: "monthly" | "annual") => {
    if (!sub) return;
    setCycle(newCycle);
    setUpdating(true);
    const res = await fetch(`/api/subscriptions/${sub.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ billingCycle: newCycle }),
    });
    setUpdating(false);
    if (res.ok) {
      setSub((s) => s ? { ...s, billingCycle: newCycle } : s);
      setMessage({ type: "success", text: `Switched to ${newCycle} billing.` });
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse max-w-3xl">
        <div className="h-32 bg-white rounded-xl border border-[#94A3B8]/20" />
        <div className="h-64 bg-white rounded-xl border border-[#94A3B8]/20" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0B1F33]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
          Billing & Subscription
        </h1>
        <p className="text-sm text-[#94A3B8] mt-1">Manage your plan and billing cycle. Prices exclude 15% VAT.</p>
      </div>

      {/* Current plan card */}
      {sub ? (
        <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-[#94A3B8]">Current plan</p>
              <p className="text-xl font-bold text-[#0B1F33]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
                {sub.plan.name}
              </p>
            </div>
            <span className={`text-xs px-3 py-1 rounded-full font-medium ${statusStyle[sub.status] ?? ""}`}>
              {statusLabel[sub.status]}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-2 border-t border-[#94A3B8]/10">
            <div>
              <p className="text-xs text-[#94A3B8]">Billing cycle</p>
              <p className="text-sm font-medium text-[#1E293B] capitalize">{sub.billingCycle}</p>
            </div>
            <div>
              <p className="text-xs text-[#94A3B8]">Amount</p>
              <p className="text-sm font-medium text-[#1E293B]">
                {fmt(sub.billingCycle === "annual" ? sub.plan.annualPriceCents : sub.plan.monthlyPriceCents)}/mo
              </p>
            </div>
            <div>
              <p className="text-xs text-[#94A3B8]">
                {sub.status === "trial" ? "Trial ends" : "Next renewal"}
              </p>
              <p className="text-sm font-medium text-[#1E293B]">
                {(sub.status === "trial" ? sub.trialEndsAt : sub.currentPeriodEnd)
                  ? new Date((sub.status === "trial" ? sub.trialEndsAt! : sub.currentPeriodEnd!)).toLocaleDateString("en-ZA")
                  : "—"}
              </p>
            </div>
          </div>

          {/* Cycle switcher */}
          <div className="pt-2">
            <p className="text-xs text-[#94A3B8] mb-2">Billing cycle</p>
            <div className="inline-flex items-center rounded-lg border border-[#94A3B8]/30 p-1 bg-[#F8FAFC]">
              {(["monthly", "annual"] as const).map((c) => (
                <button key={c} type="button"
                  onClick={() => changeCycle(c)}
                  disabled={updating || sub.billingCycle === c}
                  className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all disabled:cursor-not-allowed ${
                    cycle === c ? "bg-white shadow-sm text-[#0B1F33]" : "text-[#94A3B8] hover:text-[#1E293B]"}`}>
                  {c === "monthly" ? "Monthly" : "Annual (2 months free)"}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-6 text-center">
          <p className="text-[#94A3B8] text-sm">No active subscription. Contact your administrator.</p>
        </div>
      )}

      {message && (
        <p className={`text-sm ${message.type === "success" ? "text-[#10B981]" : "text-red-500"}`}>
          {message.text}
        </p>
      )}

      {/* Plan cards */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-[#1E293B]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
            Available plans
          </h2>
          {/* Inline cycle toggle for plan cards */}
          <div className="inline-flex items-center rounded-lg border border-[#94A3B8]/30 p-0.5 bg-[#F8FAFC] text-xs">
            {(["monthly", "annual"] as const).map((c) => (
              <button key={c} type="button"
                onClick={() => setCycle(c)}
                className={`px-3 py-1 rounded-md font-medium transition-all ${
                  cycle === c ? "bg-white shadow-sm text-[#0B1F33]" : "text-[#94A3B8]"}`}>
                {c === "monthly" ? "Monthly" : "Annual"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {plans.map((p) => {
            const isCurrent = sub?.plan.id === p.id && sub?.billingCycle === cycle;
            const price = cycle === "annual" ? p.annualPriceCents : p.monthlyPriceCents;
            const saving = (p.monthlyPriceCents - p.annualPriceCents) * 12;
            return (
              <div key={p.id}
                className={`rounded-xl border p-5 transition-all ${isCurrent ? "border-[#00848B] bg-[#00848B]/5" : "border-[#94A3B8]/20 bg-white"}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#0B1F33]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
                        {p.name}
                      </span>
                      {p.isRecommended && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#F59E0B] text-white font-medium">
                          Recommended
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#94A3B8] mt-0.5">{p.tagline}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {(p.features as string[]).slice(0, 4).map((f) => (
                        <span key={f} className="text-[10px] px-1.5 py-0.5 rounded bg-[#F8FAFC] text-[#94A3B8] border border-[#94A3B8]/20">
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0 flex flex-col items-end gap-2">
                    <div>
                      <div className="font-bold text-[#0B1F33]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
                        {fmt(price)}
                      </div>
                      <div className="text-[10px] text-[#94A3B8]">/month excl. VAT</div>
                      {cycle === "annual" && saving > 0 && (
                        <div className="text-[10px] text-[#10B981] font-medium">
                          Save {fmt(saving)}/yr
                        </div>
                      )}
                    </div>
                    {isCurrent ? (
                      <span className="text-xs text-[#00848B] font-medium">Current plan</span>
                    ) : (
                      <button
                        onClick={() => changePlan(p.id)}
                        disabled={updating}
                        className="text-xs px-3 py-1.5 rounded-lg text-white font-medium transition-opacity hover:opacity-90 disabled:opacity-50"
                        style={{
                          backgroundColor: sub?.plan && plans.findIndex((pl) => pl.id === p.id) > plans.findIndex((pl) => pl.id === sub.plan.id)
                            ? "#F59E0B"
                            : "#94A3B8",
                        }}
                      >
                        {updating ? "Updating…" : sub?.plan && plans.findIndex((pl) => pl.id === p.id) > plans.findIndex((pl) => pl.id === sub.plan.id) ? "Upgrade" : "Downgrade"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-[#94A3B8] mt-3">
          Need a custom plan for 20+ users? Contact{" "}
          <a href="mailto:sales@servicepilot.co.za" className="text-[#00848B] hover:underline">
            sales@servicepilot.co.za
          </a>
        </p>
      </div>
    </div>
  );
}
