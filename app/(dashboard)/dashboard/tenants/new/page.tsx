"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { Plan } from "@/db/schema";

// ─── Business types ───────────────────────────────────────────────────────────

const BUSINESS_TYPES = [
  { value: "plumbing",            label: "Plumbing",            icon: "🔩", services: ["Pipe repair", "Drain cleaning", "Water heater", "Leak detection"] },
  { value: "electrical",          label: "Electrical",          icon: "⚡", services: ["Fault finding", "Wiring", "DB board", "Load shedding solutions"] },
  { value: "hvac",                label: "HVAC / Aircon",       icon: "❄️", services: ["Installation", "Service", "Repair", "Gas recharge"] },
  { value: "pest_control",        label: "Pest Control",        icon: "🪲", services: ["Cockroaches", "Rats & rodents", "Ants", "Fumigation"] },
  { value: "cleaning",            label: "Cleaning",            icon: "🧹", services: ["Domestic cleaning", "Commercial cleaning", "Deep clean", "Carpet cleaning"] },
  { value: "landscaping",         label: "Landscaping",         icon: "🌿", services: ["Lawn mowing", "Tree trimming", "Garden design", "Irrigation"] },
  { value: "security",            label: "Security",            icon: "🔒", services: ["Installation", "Maintenance", "Monitoring", "Alarm response"] },
  { value: "general_maintenance", label: "General Maintenance", icon: "🔨", services: ["Handyman", "Painting", "Tiling", "Carpentry"] },
  { value: "other",               label: "Other",               icon: "🏢", services: [] },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

const fmt = (cents: number) =>
  `R${(cents / 100).toLocaleString("en-ZA", { minimumFractionDigits: 0 })}`;

const inputCls =
  "w-full px-3 py-2 rounded-lg border border-[#94A3B8]/40 bg-[#F8FAFC] text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#00848B] text-sm";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-[#1E293B]">{label}</label>
      {children}
    </div>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-[#94A3B8]">{label}</span>
      <span className="text-[#1E293B] font-medium">{value}</span>
    </div>
  );
}

// ─── Types ───────────────────────────────────────────────────────────────────

interface FormData {
  name: string; businessType: string; businessEmail: string;
  businessPhone: string; businessAddress: string;
  planId: string; billingCycle: "monthly" | "annual";
  adminFirstName: string; adminLastName: string;
  adminEmail: string; adminUsername: string; adminPassword: string;
}

const empty: FormData = {
  name: "", businessType: "", businessEmail: "", businessPhone: "", businessAddress: "",
  planId: "", billingCycle: "monthly",
  adminFirstName: "", adminLastName: "", adminEmail: "", adminUsername: "", adminPassword: "",
};

// ─── Component ───────────────────────────────────────────────────────────────

export default function NewTenantPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormData>(empty);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/plans").then((r) => r.json()).then(setPlans).catch(() => {});
  }, []);

  const set = (field: keyof FormData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((p) => ({ ...p, [field]: e.target.value }));

  const handleNameBlur = () => {
    if (!form.adminUsername && form.adminFirstName) {
      const raw = `${form.adminFirstName}${form.adminLastName}`.toLowerCase().replace(/[^a-z0-9]/g, "");
      setForm((p) => ({ ...p, adminUsername: raw }));
    }
  };

  const selectedPlan = plans.find((p) => p.id === form.planId);
  const selectedType = BUSINESS_TYPES.find((t) => t.value === form.businessType);

  const canStep1 = form.name.trim() && form.businessType;
  const canStep2 = !!form.planId;
  const canStep3 = form.adminFirstName && form.adminEmail && form.adminUsername && form.adminPassword.length >= 8;

  const handleSubmit = async () => {
    setSubmitting(true); setError("");
    try {
      const res = await fetch("/api/tenants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Failed to create business"); setSubmitting(false); return; }
      router.push("/dashboard/tenants");
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  };

  const planPrice = (p: Plan) =>
    form.billingCycle === "annual" ? p.annualPriceCents : p.monthlyPriceCents;

  const annualSaving = (p: Plan) =>
    (p.monthlyPriceCents - p.annualPriceCents) * 12;

  return (
    <div className="max-w-2xl space-y-6">
      {/* Header */}
      <div>
        <button
          onClick={() => step > 1 ? setStep((s) => s - 1) : router.back()}
          className="text-sm text-[#94A3B8] hover:text-[#1E293B] mb-3 flex items-center gap-1"
        >
          ← Back
        </button>
        <h1 className="text-2xl font-bold text-[#0B1F33]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
          Add Business
        </h1>
        <p className="text-sm text-[#94A3B8] mt-1">Step {step} of 4</p>
      </div>

      {/* Progress bar */}
      <div className="flex gap-2">
        {[1, 2, 3, 4].map((s) => (
          <div key={s} className="flex-1 h-1.5 rounded-full transition-colors"
            style={{ backgroundColor: s <= step ? "#F59E0B" : "#E2E8F0" }} />
        ))}
      </div>

      {/* ── Step 1: Business info ── */}
      {step === 1 && (
        <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-6 space-y-5">
          <h2 className="font-semibold text-[#1E293B]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
            Business details
          </h2>

          <Field label="Business name *">
            <input type="text" value={form.name} onChange={set("name")} placeholder="e.g. Cape Plumbing Co." className={inputCls} />
          </Field>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-[#1E293B]">Business type *</label>
            <div className="grid grid-cols-3 gap-2">
              {BUSINESS_TYPES.map((t) => (
                <button key={t.value} type="button"
                  onClick={() => setForm((p) => ({ ...p, businessType: t.value }))}
                  className={`flex flex-col items-center gap-1 p-3 rounded-lg border text-center transition-all
                    ${form.businessType === t.value
                      ? "border-[#00848B] bg-[#00848B]/5 text-[#00848B] font-medium"
                      : "border-[#94A3B8]/30 text-[#1E293B] hover:border-[#00848B]/40"}`}
                >
                  <span className="text-xl">{t.icon}</span>
                  <span className="text-xs leading-tight">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <Field label="Business email">
            <input type="email" value={form.businessEmail} onChange={set("businessEmail")} placeholder="info@business.co.za" className={inputCls} />
          </Field>
          <Field label="Phone number">
            <input type="tel" value={form.businessPhone} onChange={set("businessPhone")} placeholder="+27 21 000 0000" className={inputCls} />
          </Field>
          <Field label="Business address">
            <textarea value={form.businessAddress} onChange={set("businessAddress")} rows={2} placeholder="Street, City, Province" className={`${inputCls} resize-none`} />
          </Field>

          <button onClick={() => canStep1 && setStep(2)} disabled={!canStep1}
            className="w-full py-2.5 rounded-lg font-semibold text-sm text-white transition-opacity hover:opacity-90 disabled:opacity-40"
            style={{ backgroundColor: "#F59E0B" }}>
            Continue →
          </button>
        </div>
      )}

      {/* ── Step 2: Plan selection ── */}
      {step === 2 && (
        <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-6 space-y-5">
          <div>
            <h2 className="font-semibold text-[#1E293B]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
              Choose a plan
            </h2>
            <p className="text-xs text-[#94A3B8] mt-0.5">Prices in ZAR, excluding VAT (15%)</p>
          </div>

          {/* Billing toggle */}
          <div className="inline-flex items-center rounded-lg border border-[#94A3B8]/30 p-1 bg-[#F8FAFC]">
            {(["monthly", "annual"] as const).map((c) => (
              <button key={c} type="button"
                onClick={() => setForm((p) => ({ ...p, billingCycle: c }))}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  form.billingCycle === c ? "bg-white shadow-sm text-[#0B1F33]" : "text-[#94A3B8]"}`}>
                {c === "monthly" ? "Monthly" : "Annual (2 months free)"}
              </button>
            ))}
          </div>

          {/* Plan cards */}
          <div className="space-y-3">
            {plans.map((p) => {
              const selected = form.planId === p.id;
              const price = planPrice(p);
              const saving = annualSaving(p);
              return (
                <button key={p.id} type="button"
                  onClick={() => setForm((prev) => ({ ...prev, planId: p.id }))}
                  className={`w-full text-left rounded-xl border p-4 transition-all ${
                    selected ? "border-[#00848B] bg-[#00848B]/5" : "border-[#94A3B8]/20 hover:border-[#00848B]/40"}`}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`font-semibold text-sm ${selected ? "text-[#00848B]" : "text-[#1E293B]"}`}
                          style={{ fontFamily: "var(--font-space-grotesk)" }}>
                          {p.name}
                        </span>
                        {p.isRecommended && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#F59E0B] text-white font-medium">
                            Recommended
                          </span>
                        )}
                        {p.isCustom && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#0B1F33] text-white font-medium">
                            Custom
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#94A3B8] mt-0.5">{p.tagline}</p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {(p.features as string[]).slice(0, 3).map((f) => (
                          <span key={f} className="text-[10px] px-1.5 py-0.5 rounded bg-[#F8FAFC] text-[#94A3B8] border border-[#94A3B8]/20">
                            {f}
                          </span>
                        ))}
                        {(p.features as string[]).length > 3 && (
                          <span className="text-[10px] text-[#94A3B8]">+{(p.features as string[]).length - 3} more</span>
                        )}
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="font-bold text-[#0B1F33]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
                        {p.isCustom && form.billingCycle === "annual" ? "Custom" : fmt(price)}
                      </div>
                      <div className="text-[10px] text-[#94A3B8]">/month</div>
                      {form.billingCycle === "annual" && !p.isCustom && saving > 0 && (
                        <div className="text-[10px] text-[#10B981] font-medium mt-0.5">
                          Save {fmt(saving)}/yr
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <button onClick={() => canStep2 && setStep(3)} disabled={!canStep2}
            className="w-full py-2.5 rounded-lg font-semibold text-sm text-white transition-opacity hover:opacity-90 disabled:opacity-40"
            style={{ backgroundColor: "#F59E0B" }}>
            Continue →
          </button>
        </div>
      )}

      {/* ── Step 3: Admin user ── */}
      {step === 3 && (
        <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-6 space-y-5">
          <div>
            <h2 className="font-semibold text-[#1E293B]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
              Admin user
            </h2>
            <p className="text-xs text-[#94A3B8] mt-0.5">This person will manage <strong>{form.name}</strong>.</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="First name *">
              <input type="text" value={form.adminFirstName} onChange={set("adminFirstName")} onBlur={handleNameBlur} placeholder="Jane" className={inputCls} />
            </Field>
            <Field label="Last name">
              <input type="text" value={form.adminLastName} onChange={set("adminLastName")} onBlur={handleNameBlur} placeholder="Smith" className={inputCls} />
            </Field>
          </div>

          <Field label="Email address *">
            <input type="email" value={form.adminEmail} onChange={set("adminEmail")} placeholder="jane@business.co.za" className={inputCls} />
          </Field>
          <Field label="Username *">
            <input type="text" value={form.adminUsername} onChange={set("adminUsername")} placeholder="janesmith" className={inputCls} />
          </Field>
          <Field label="Temporary password *">
            <input type="password" value={form.adminPassword} onChange={set("adminPassword")} placeholder="Min. 8 characters" minLength={8} className={inputCls} />
            <p className="text-xs text-[#94A3B8] mt-1">The admin should change this on first login.</p>
          </Field>

          <button onClick={() => canStep3 && setStep(4)} disabled={!canStep3}
            className="w-full py-2.5 rounded-lg font-semibold text-sm text-white transition-opacity hover:opacity-90 disabled:opacity-40"
            style={{ backgroundColor: "#F59E0B" }}>
            Continue →
          </button>
        </div>
      )}

      {/* ── Step 4: Review ── */}
      {step === 4 && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-6 space-y-3">
            <h2 className="font-semibold text-[#1E293B] mb-2" style={{ fontFamily: "var(--font-space-grotesk)" }}>Review</h2>
            <ReviewRow label="Business" value={form.name} />
            <ReviewRow label="Type" value={selectedType?.label ?? "Other"} />
            {form.businessEmail && <ReviewRow label="Business email" value={form.businessEmail} />}
            {form.businessPhone && <ReviewRow label="Phone" value={form.businessPhone} />}
            <div className="border-t border-[#94A3B8]/10 pt-3 mt-3" />
            <ReviewRow label="Plan" value={selectedPlan?.name ?? "—"} />
            <ReviewRow label="Billing" value={form.billingCycle === "annual" ? `Annual — ${selectedPlan ? fmt(selectedPlan.annualPriceCents) : "—"}/mo` : `Monthly — ${selectedPlan ? fmt(selectedPlan.monthlyPriceCents) : "—"}/mo`} />
            <div className="border-t border-[#94A3B8]/10 pt-3 mt-3" />
            <ReviewRow label="Admin name" value={`${form.adminFirstName} ${form.adminLastName}`.trim()} />
            <ReviewRow label="Admin email" value={form.adminEmail} />
            <ReviewRow label="Admin username" value={form.adminUsername} />
          </div>

          {selectedType && selectedType.services.length > 0 && (
            <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-5 space-y-3">
              <h2 className="font-semibold text-[#1E293B] text-sm" style={{ fontFamily: "var(--font-space-grotesk)" }}>
                {selectedType.icon} Onboarding — default services
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {selectedType.services.map((s) => (
                  <div key={s} className="flex items-center gap-2 text-sm text-[#1E293B]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00848B] flex-shrink-0" />
                    {s}
                  </div>
                ))}
              </div>
            </div>
          )}

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button onClick={handleSubmit} disabled={submitting}
            className="w-full py-2.5 rounded-lg font-semibold text-sm text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: "#F59E0B" }}>
            {submitting ? "Creating business…" : "Create Business"}
          </button>
        </div>
      )}
    </div>
  );
}
