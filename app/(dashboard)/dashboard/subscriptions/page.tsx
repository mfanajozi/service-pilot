"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Plan } from "@/db/schema";

interface SubRow {
  id: string;
  billingCycle: "monthly" | "annual";
  status: "trial" | "active" | "past_due" | "suspended" | "cancelled";
  currentPeriodEnd: string | null;
  trialEndsAt: string | null;
  adminNotes: string | null;
  cancelledAt: string | null;
  tenant: { id: string; name: string; slug: string; status: string };
  plan: { id: string; name: string; slug: string; monthlyPriceCents: number; annualPriceCents: number };
}

const statusStyle: Record<string, string> = {
  active:    "bg-[#10B981]/10 text-[#10B981]",
  trial:     "bg-[#F59E0B]/10 text-[#F59E0B]",
  past_due:  "bg-red-100 text-red-600",
  suspended: "bg-red-200 text-red-700",
  cancelled: "bg-[#94A3B8]/10 text-[#94A3B8]",
};

const fmt = (cents: number) =>
  `R${(cents / 100).toLocaleString("en-ZA", { minimumFractionDigits: 0 })}`;

export default function SubscriptionsPage() {
  const [rows, setRows] = useState<SubRow[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<Record<string, boolean>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/subscriptions").then((r) => r.json()),
      fetch("/api/plans").then((r) => r.json()),
    ]).then(([subs, ps]) => {
      setRows(subs);
      setPlans(ps);
      const n: Record<string, string> = {};
      subs.forEach((s: SubRow) => { n[s.id] = s.adminNotes ?? ""; });
      setNotes(n);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const patch = async (id: string, body: object) => {
    setUpdating((u) => ({ ...u, [id]: true }));
    const res = await fetch(`/api/subscriptions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      const updated = await res.json();
      setRows((prev) =>
        prev.map((r) =>
          r.id === id
            ? { ...r, ...updated, tenant: r.tenant, plan: plans.find((p) => p.id === updated.planId) ? { ...r.plan, id: updated.planId, name: plans.find((p) => p.id === updated.planId)!.name } : r.plan }
            : r
        )
      );
      // Refresh to get joined data
      fetch("/api/subscriptions").then((r) => r.json()).then(setRows).catch(() => {});
    }
    setUpdating((u) => ({ ...u, [id]: false }));
  };

  const price = (sub: SubRow) =>
    sub.billingCycle === "annual" ? sub.plan.annualPriceCents : sub.plan.monthlyPriceCents;

  if (loading) {
    return (
      <div className="space-y-3 animate-pulse">
        {[1,2,3].map((i) => <div key={i} className="h-16 bg-white rounded-xl border border-[#94A3B8]/20" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0B1F33]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
          Subscriptions
        </h1>
        <p className="text-sm text-[#94A3B8] mt-1">
          {rows.length} subscription{rows.length !== 1 ? "s" : ""} — manage plans, cycles, and status for all businesses.
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-12 text-center">
          <p className="text-4xl mb-3">💳</p>
          <p className="font-semibold text-[#1E293B]">No subscriptions yet</p>
          <p className="text-sm text-[#94A3B8] mt-1">Add a business and assign a plan to see subscriptions here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((sub) => (
            <div key={sub.id} className="bg-white rounded-xl border border-[#94A3B8]/20 overflow-hidden">
              {/* Row */}
              <div className="flex items-center gap-4 px-5 py-4">
                {/* Business */}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-[#1E293B] text-sm truncate">{sub.tenant.name}</p>
                  <p className="text-xs text-[#94A3B8]">{sub.tenant.slug}</p>
                </div>

                {/* Plan picker */}
                <select
                  value={sub.plan.id}
                  disabled={updating[sub.id]}
                  onChange={(e) => patch(sub.id, { planId: e.target.value })}
                  className="text-sm border border-[#94A3B8]/30 rounded-lg px-2 py-1.5 text-[#1E293B] bg-white focus:outline-none focus:ring-2 focus:ring-[#00848B]"
                >
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>

                {/* Billing cycle */}
                <select
                  value={sub.billingCycle}
                  disabled={updating[sub.id]}
                  onChange={(e) => patch(sub.id, { billingCycle: e.target.value })}
                  className="text-sm border border-[#94A3B8]/30 rounded-lg px-2 py-1.5 text-[#1E293B] bg-white focus:outline-none focus:ring-2 focus:ring-[#00848B]"
                >
                  <option value="monthly">Monthly</option>
                  <option value="annual">Annual</option>
                </select>

                {/* Price */}
                <div className="text-right w-20 flex-shrink-0">
                  <p className="text-sm font-semibold text-[#0B1F33]">{fmt(price(sub))}</p>
                  <p className="text-[10px] text-[#94A3B8]">/mo</p>
                </div>

                {/* Status */}
                <select
                  value={sub.status}
                  disabled={updating[sub.id]}
                  onChange={(e) => patch(sub.id, { status: e.target.value })}
                  className={`text-xs font-medium border-0 rounded-full px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#00848B] ${statusStyle[sub.status] ?? ""}`}
                >
                  <option value="trial">Trial</option>
                  <option value="active">Active</option>
                  <option value="past_due">Past due</option>
                  <option value="suspended">Suspended</option>
                  <option value="cancelled">Cancelled</option>
                </select>

                {/* Renewal */}
                <div className="text-right w-24 flex-shrink-0">
                  <p className="text-xs text-[#94A3B8]">
                    {sub.status === "trial" && sub.trialEndsAt
                      ? `Trial ends ${new Date(sub.trialEndsAt).toLocaleDateString("en-ZA")}`
                      : sub.currentPeriodEnd
                      ? `Renews ${new Date(sub.currentPeriodEnd).toLocaleDateString("en-ZA")}`
                      : "—"}
                  </p>
                </div>

                {/* Invoice */}
                <Link
                  href={`/dashboard/subscriptions/${sub.id}/invoice`}
                  className="text-xs px-2 py-1 rounded-md border border-[#94A3B8]/30 text-[#94A3B8] hover:text-[#0B1F33] hover:border-[#0B1F33] transition-colors whitespace-nowrap"
                >
                  Invoice
                </Link>

                {/* Expand */}
                <button
                  onClick={() => setExpanded(expanded === sub.id ? null : sub.id)}
                  className="text-[#94A3B8] hover:text-[#1E293B] text-xs transition-colors"
                >
                  {expanded === sub.id ? "▲" : "▼"}
                </button>
              </div>

              {/* Expanded — admin notes */}
              {expanded === sub.id && (
                <div className="px-5 pb-4 border-t border-[#94A3B8]/10 pt-4 space-y-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-[#94A3B8]">Admin notes</label>
                    <textarea
                      value={notes[sub.id] ?? ""}
                      onChange={(e) => setNotes((n) => ({ ...n, [sub.id]: e.target.value }))}
                      rows={2}
                      placeholder="Internal notes visible only to super admins…"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#94A3B8]/40 bg-[#F8FAFC] text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#00848B] resize-none"
                    />
                    <button
                      onClick={() => patch(sub.id, { adminNotes: notes[sub.id] })}
                      disabled={updating[sub.id]}
                      className="text-xs px-3 py-1.5 rounded-lg text-white font-medium disabled:opacity-50"
                      style={{ backgroundColor: "#00848B" }}
                    >
                      Save notes
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
