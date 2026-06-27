"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface TenantDetail {
  id: string;
  name: string;
  slug: string;
  businessType: string | null;
  businessEmail: string | null;
  businessPhone: string | null;
  businessAddress: string | null;
  websiteUrl: string | null;
  cipcNumber: string | null;
  vatNumber: string | null;
  logoUrl: string | null;
  primaryColor: string | null;
  accentColor: string | null;
  domain: string | null;
  status: string;
  subscription: { id: string; status: string; planName: string | null } | null;
}

const inputCls =
  "w-full px-3 py-2 rounded-lg border border-[#94A3B8]/40 bg-[#F8FAFC] text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#00848B] text-sm";

const businessTypes = [
  { value: "plumbing", label: "Plumbing" },
  { value: "electrical", label: "Electrical" },
  { value: "hvac", label: "HVAC / Aircon" },
  { value: "pest_control", label: "Pest Control" },
  { value: "cleaning", label: "Cleaning" },
  { value: "landscaping", label: "Landscaping" },
  { value: "security", label: "Security" },
  { value: "general_maintenance", label: "General Maintenance" },
  { value: "other", label: "Other" },
];

function toSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function TenantDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [data, setData] = useState<TenantDetail | null>(null);
  const [form, setForm] = useState<Partial<TenantDetail>>({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [slugEdited, setSlugEdited] = useState(false);

  useEffect(() => {
    fetch(`/api/tenants/${id}`)
      .then((r) => r.json())
      .then((d) => { setData(d); setForm(d); })
      .catch(() => setMsg({ type: "error", text: "Failed to load tenant." }));
  }, [id]);

  const set = (field: keyof TenantDetail) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const val = e.target.value;
      setForm((p) => {
        const next = { ...p, [field]: val };
        if (field === "name" && !slugEdited) {
          next.slug = toSlug(val);
        }
        return next;
      });
    };

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSlugEdited(true);
    setForm((p) => ({ ...p, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") }));
  };

  const handleSave = async () => {
    setSaving(true);
    setMsg(null);
    const res = await fetch(`/api/tenants/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const result = await res.json();
    setSaving(false);
    if (res.ok) {
      setData((d) => d ? { ...d, ...result } : d);
      setForm((f) => ({ ...f, ...result }));
      setMsg({ type: "success", text: "Changes saved successfully." });
    } else {
      setMsg({ type: "error", text: result.error ?? "Failed to save." });
    }
  };

  if (!data) {
    return (
      <div className="space-y-4 animate-pulse max-w-2xl">
        <div className="h-8 w-48 bg-[#94A3B8]/20 rounded" />
        <div className="h-64 bg-white rounded-xl border border-[#94A3B8]/20" />
      </div>
    );
  }

  const bookingUrl = typeof window !== "undefined"
    ? `${window.location.origin}/book/${form.slug ?? data.slug}`
    : `/book/${form.slug ?? data.slug}`;

  return (
    <div className="max-w-2xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/dashboard/tenants" className="text-[#94A3B8] hover:text-[#1E293B] transition-colors text-sm">
          ← Businesses
        </Link>
        <span className="text-[#94A3B8]">/</span>
        <h1 className="text-xl font-bold text-[#0B1F33]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
          {data.name}
        </h1>
      </div>

      {/* Booking URL card */}
      <div className="bg-[#0B1F33] rounded-xl p-5 text-white space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-white/50">Customer Booking URL</p>
        <div className="flex items-center gap-3 flex-wrap">
          <code className="flex-1 min-w-0 text-[#00848B] font-mono text-sm bg-white/10 px-3 py-2 rounded-lg truncate">
            {bookingUrl}
          </code>
          <button
            onClick={() => navigator.clipboard.writeText(bookingUrl)}
            className="text-xs px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors whitespace-nowrap"
          >
            Copy
          </button>
          <Link
            href={`/book/${form.slug ?? data.slug}`}
            target="_blank"
            className="text-xs px-3 py-2 rounded-lg bg-[#00848B] hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            Preview
          </Link>
        </div>
        <p className="text-xs text-white/40">
          Share this link with customers so they can book directly. The URL is based on the business slug below.
        </p>
      </div>

      {/* Subscription status */}
      {data.subscription && (
        <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-[#1E293B]">Subscription</p>
            <p className="text-xs text-[#94A3B8]">{data.subscription.planName ?? "No plan"}</p>
          </div>
          <span className={`text-xs font-medium px-2 py-1 rounded-full capitalize ${
            data.subscription.status === "active" ? "bg-[#10B981]/10 text-[#10B981]" :
            data.subscription.status === "trial" ? "bg-[#F59E0B]/10 text-[#F59E0B]" :
            "bg-red-100 text-red-600"
          }`}>
            {data.subscription.status}
          </span>
        </div>
      )}

      {/* Business details */}
      <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-6 space-y-4">
        <h2 className="text-sm font-semibold text-[#1E293B]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
          Business Details
        </h2>

        <div className="space-y-1">
          <label className="block text-sm font-medium text-[#1E293B]">Business name</label>
          <input value={form.name ?? ""} onChange={set("name")} className={inputCls} placeholder="Business name" />
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium text-[#1E293B]">
            Booking URL slug
            <span className="ml-2 text-xs text-[#94A3B8] font-normal">Used in the customer booking link</span>
          </label>
          <div className="flex items-center gap-2">
            <span className="text-sm text-[#94A3B8] whitespace-nowrap">/book/</span>
            <input
              value={form.slug ?? ""}
              onChange={handleSlugChange}
              className={inputCls}
              placeholder="business-slug"
              pattern="[a-z0-9-]+"
            />
          </div>
          <p className="text-xs text-[#94A3B8]">Lowercase letters, numbers, and hyphens only. Must be unique.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#1E293B]">Business type</label>
            <select value={form.businessType ?? "other"} onChange={set("businessType")} className={inputCls}>
              {businessTypes.map((bt) => (
                <option key={bt.value} value={bt.value}>{bt.label}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#1E293B]">Status</label>
            <select value={form.status ?? "active"} onChange={set("status")} className={inputCls}>
              <option value="trial">Trial</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium text-[#1E293B]">Business email</label>
          <input type="email" value={form.businessEmail ?? ""} onChange={set("businessEmail")} className={inputCls} placeholder="info@business.co.za" />
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium text-[#1E293B]">Business phone</label>
          <input type="tel" value={form.businessPhone ?? ""} onChange={set("businessPhone")} className={inputCls} placeholder="+27 21 000 0000" />
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium text-[#1E293B]">Website</label>
          <input type="url" value={form.websiteUrl ?? ""} onChange={set("websiteUrl")} className={inputCls} placeholder="https://business.co.za" />
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium text-[#1E293B]">Business address</label>
          <textarea value={form.businessAddress ?? ""} onChange={set("businessAddress")} rows={2} className={`${inputCls} resize-none`} placeholder="Street, suburb, city" />
        </div>
      </div>

      {/* Legal */}
      <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-6 space-y-4">
        <h2 className="text-sm font-semibold text-[#1E293B]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
          Legal
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#1E293B]">CIPC number</label>
            <input value={form.cipcNumber ?? ""} onChange={set("cipcNumber")} className={inputCls} placeholder="2019/123456/07" />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#1E293B]">VAT number</label>
            <input value={form.vatNumber ?? ""} onChange={set("vatNumber")} className={inputCls} placeholder="4123456789" />
          </div>
        </div>
        <div className="space-y-1">
          <label className="block text-sm font-medium text-[#1E293B]">Custom domain</label>
          <input value={form.domain ?? ""} onChange={set("domain")} className={inputCls} placeholder="yourbusiness.co.za" />
          <p className="text-xs text-[#94A3B8]">Optional paid add-on. Contact support to activate DNS mapping.</p>
        </div>
      </div>

      {msg && (
        <p className={`text-sm ${msg.type === "success" ? "text-[#10B981]" : "text-red-500"}`}>{msg.text}</p>
      )}

      <div className="flex gap-3">
        <button
          onClick={() => router.push("/dashboard/tenants")}
          className="px-5 py-2.5 rounded-lg border border-[#94A3B8]/30 text-sm text-[#94A3B8] hover:text-[#1E293B] transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2.5 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          style={{ backgroundColor: "#F59E0B" }}
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </div>
  );
}
