"use client";

import { useEffect, useState } from "react";
import type { Plan } from "@/db/schema";

const fmt = (cents: number) =>
  (cents / 100).toLocaleString("en-ZA", { minimumFractionDigits: 0 });

const parseCents = (val: string) =>
  Math.round(parseFloat(val.replace(/[^0-9.]/g, "")) * 100);

export default function PlansPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [editing, setEditing] = useState<Record<string, Partial<Plan>>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/plans")
      .then((r) => r.json())
      .then((data) => { setPlans(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const startEdit = (plan: Plan) => {
    setEditing((e) => ({
      ...e,
      [plan.id]: {
        monthlyPriceCents: plan.monthlyPriceCents,
        annualPriceCents: plan.annualPriceCents,
        maxUsers: plan.maxUsers,
        storageLimitGb: plan.storageLimitGb,
        maxQuotesPerMonth: plan.maxQuotesPerMonth,
        isRecommended: plan.isRecommended,
      },
    }));
  };

  const cancelEdit = (id: string) => {
    setEditing((e) => { const n = { ...e }; delete n[id]; return n; });
  };

  const handleSave = async (plan: Plan) => {
    const patch = editing[plan.id];
    if (!patch) return;
    setSaving((s) => ({ ...s, [plan.id]: true }));

    const res = await fetch(`/api/plans/${plan.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });

    setSaving((s) => ({ ...s, [plan.id]: false }));

    if (res.ok) {
      const updated = await res.json();
      setPlans((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setEditing((e) => { const n = { ...e }; delete n[plan.id]; return n; });
      setSaved((s) => ({ ...s, [plan.id]: true }));
      setTimeout(() => setSaved((s) => ({ ...s, [plan.id]: false })), 2000);
    }
  };

  const setField = (id: string, field: keyof Plan, raw: string) => {
    setEditing((e) => ({ ...e, [id]: { ...e[id], [field]: raw === "" ? null : parseCents(raw) } }));
  };

  const annualSave = (p: Plan) => {
    const monthly = editing[p.id]?.monthlyPriceCents ?? p.monthlyPriceCents;
    const annual = editing[p.id]?.annualPriceCents ?? p.annualPriceCents;
    return ((monthly - annual) * 12) / 100;
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-40 bg-white rounded-xl border border-[#94A3B8]/20" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0B1F33]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
          Pricing Plans
        </h1>
        <p className="text-sm text-[#94A3B8] mt-1">
          Edit plan prices, limits, and features. Prices in ZAR (cents). Changes apply immediately.
        </p>
      </div>

      <div className="space-y-4">
        {plans.map((plan) => {
          const isEditing = !!editing[plan.id];
          const e = editing[plan.id] ?? {};

          const monthly = e.monthlyPriceCents ?? plan.monthlyPriceCents;
          const annual = e.annualPriceCents ?? plan.annualPriceCents;

          return (
            <div key={plan.id} className="bg-white rounded-xl border border-[#94A3B8]/20 overflow-hidden">
              {/* Card header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#94A3B8]/10 bg-[#F8FAFC]">
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-[#0B1F33]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
                    {plan.name}
                  </span>
                  <span className="text-xs text-[#94A3B8]">{plan.tagline}</span>
                  {plan.isRecommended && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F59E0B] text-white font-medium">
                      Recommended
                    </span>
                  )}
                  {plan.isCustom && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#0B1F33] text-white font-medium">
                      Custom
                    </span>
                  )}
                  {saved[plan.id] && (
                    <span className="text-xs text-[#10B981] font-medium">✓ Saved</span>
                  )}
                </div>
                <div className="flex gap-2">
                  {!isEditing ? (
                    <button
                      onClick={() => startEdit(plan)}
                      className="text-xs px-3 py-1.5 rounded-lg border border-[#94A3B8]/30 text-[#1E293B] hover:border-[#00848B] hover:text-[#00848B] transition-colors"
                    >
                      Edit pricing
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => cancelEdit(plan.id)}
                        className="text-xs px-3 py-1.5 rounded-lg border border-[#94A3B8]/30 text-[#94A3B8] hover:text-[#1E293B] transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleSave(plan)}
                        disabled={saving[plan.id]}
                        className="text-xs px-3 py-1.5 rounded-lg text-white font-medium transition-opacity hover:opacity-90 disabled:opacity-50"
                        style={{ backgroundColor: "#F59E0B" }}
                      >
                        {saving[plan.id] ? "Saving…" : "Save changes"}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Card body */}
              <div className="px-6 py-5 grid grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Monthly price */}
                <PriceField
                  label="Monthly price"
                  display={`R${fmt(monthly)}/mo`}
                  value={fmt(monthly)}
                  isEditing={isEditing}
                  onChange={(v) => setField(plan.id, "monthlyPriceCents", v)}
                />

                {/* Annual price */}
                <PriceField
                  label="Annual price (per month)"
                  display={`R${fmt(annual)}/mo`}
                  value={fmt(annual)}
                  isEditing={isEditing}
                  onChange={(v) => setField(plan.id, "annualPriceCents", v)}
                  hint={annualSave(plan) > 0 ? `Saves R${annualSave(plan).toFixed(0)}/yr` : undefined}
                />

                {/* User limit */}
                <LimitField
                  label="Max users"
                  value={plan.maxUsers}
                  editValue={e.maxUsers}
                  isEditing={isEditing}
                  onChange={(v) =>
                    setEditing((ed) => ({
                      ...ed,
                      [plan.id]: { ...ed[plan.id], maxUsers: v === "" ? null : parseInt(v) || null },
                    }))
                  }
                />

                {/* Storage */}
                <LimitField
                  label="Storage (GB)"
                  value={plan.storageLimitGb}
                  editValue={e.storageLimitGb}
                  isEditing={isEditing}
                  onChange={(v) =>
                    setEditing((ed) => ({
                      ...ed,
                      [plan.id]: { ...ed[plan.id], storageLimitGb: v === "" ? null : parseInt(v) || null },
                    }))
                  }
                  suffix="GB"
                />
              </div>

              {/* Features list */}
              <div className="px-6 pb-5">
                <p className="text-xs font-medium text-[#94A3B8] mb-2">Features</p>
                <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                  {(plan.features as string[]).map((f) => (
                    <div key={f} className="flex items-center gap-1.5 text-xs text-[#1E293B]">
                      <span className="text-[#10B981]">✓</span>
                      {f}
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommended toggle */}
              {isEditing && (
                <div className="px-6 pb-5">
                  <label className="flex items-center gap-2 cursor-pointer w-fit">
                    <input
                      type="checkbox"
                      checked={e.isRecommended ?? plan.isRecommended}
                      onChange={(ev) =>
                        setEditing((ed) => ({ ...ed, [plan.id]: { ...ed[plan.id], isRecommended: ev.target.checked } }))
                      }
                      className="rounded"
                    />
                    <span className="text-sm text-[#1E293B]">Mark as recommended</span>
                  </label>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="text-xs text-[#94A3B8] bg-white rounded-lg border border-[#94A3B8]/20 p-4">
        💡 <strong>Annual billing</strong> = pay for 10 months, get 12 (2 months free). The &quot;Annual price&quot; field is
        the monthly equivalent shown to customers when billing annually. Annual total = Annual price × 12.
      </div>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function PriceField({
  label, display, value, isEditing, onChange, hint,
}: {
  label: string; display: string; value: string;
  isEditing: boolean; onChange: (v: string) => void; hint?: string;
}) {
  return (
    <div className="space-y-1">
      <p className="text-xs text-[#94A3B8]">{label}</p>
      {isEditing ? (
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[#94A3B8]">R</span>
          <input
            type="number" defaultValue={value} min="0" step="1"
            onChange={(e) => onChange(e.target.value)}
            className="w-full pl-6 pr-3 py-1.5 rounded-lg border border-[#94A3B8]/40 bg-[#F8FAFC] text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#00848B] text-sm"
          />
        </div>
      ) : (
        <p className="font-semibold text-[#0B1F33]" style={{ fontFamily: "var(--font-space-grotesk)" }}>{display}</p>
      )}
      {hint && <p className="text-[10px] text-[#10B981]">{hint}</p>}
    </div>
  );
}

function LimitField({
  label, value, editValue, isEditing, onChange, suffix,
}: {
  label: string; value: number | null; editValue?: number | null;
  isEditing: boolean; onChange: (v: string) => void; suffix?: string;
}) {
  const display = (editValue !== undefined ? editValue : value) ?? null;
  return (
    <div className="space-y-1">
      <p className="text-xs text-[#94A3B8]">{label}</p>
      {isEditing ? (
        <input
          type="number" defaultValue={value ?? ""} min="0" placeholder="∞ unlimited"
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3 py-1.5 rounded-lg border border-[#94A3B8]/40 bg-[#F8FAFC] text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#00848B] text-sm"
        />
      ) : (
        <p className="font-semibold text-[#0B1F33]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
          {display == null ? "Unlimited" : `${display}${suffix ? ` ${suffix}` : ""}`}
        </p>
      )}
    </div>
  );
}
