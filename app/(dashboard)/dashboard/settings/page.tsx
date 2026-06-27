"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import Image from "next/image";

// ─── Types ───────────────────────────────────────────────────────────────────

interface TenantData {
  id: string; name: string; slug: string;
  businessEmail: string | null; businessPhone: string | null;
  businessAddress: string | null; websiteUrl: string | null;
  cipcNumber: string | null; vatNumber: string | null;
  primaryColor: string | null; accentColor: string | null;
  logoUrl: string | null;
}

type Tab = "business" | "branding" | "legal";

const inputCls =
  "w-full px-3 py-2 rounded-lg border border-[#94A3B8]/40 bg-[#F8FAFC] text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#00848B] text-sm";

// ─── Super Admin Settings ─────────────────────────────────────────────────────

function SuperAdminSettings() {
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0B1F33]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
          Platform Settings
        </h1>
        <p className="text-sm text-[#94A3B8] mt-1">Global configuration for the Service Pilot platform.</p>
      </div>

      <Card title="Platform" description="Global platform identity">
        <Row label="Platform name" value="Service Pilot" />
        <Row label="Support email" value="support@servicepilot.co.za" />
        <Row label="Base URL" value="https://servicepilot.co.za" />
      </Card>

      <Card title="Add-on pricing" description="Prices for optional paid add-ons (excluding 15% VAT)">
        <Row label="Custom domain" value="R20 / month" />
        <Row label="SMS bundle" value="R250 / 1 000 messages" />
        <Row label="WhatsApp bundle" value="R350 / 1 000 messages" />
        <Row label="Extra storage" value="R150 / month per 10 GB" />
        <Row label="Extra technician" value="R150 / month per user" />
      </Card>

      <Card title="Notifications" description="System-wide email provider">
        <p className="text-sm text-[#94A3B8]">Email provider configuration coming soon.</p>
      </Card>
    </div>
  );
}

function Card({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-6 space-y-4">
      <div>
        <h2 className="text-sm font-semibold text-[#1E293B]" style={{ fontFamily: "var(--font-space-grotesk)" }}>{title}</h2>
        <p className="text-xs text-[#94A3B8] mt-0.5">{description}</p>
      </div>
      <div className="border-t border-[#94A3B8]/10 pt-4 space-y-3">{children}</div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-[#1E293B]">{label}</span>
      <span className="text-[#94A3B8]">{value}</span>
    </div>
  );
}

// ─── Tenant Settings ──────────────────────────────────────────────────────────

function TenantSettings() {
  const [tab, setTab] = useState<Tab>("business");
  const [data, setData] = useState<TenantData | null>(null);
  const [form, setForm] = useState<Partial<TenantData>>({});
  const [saving, setSaving] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const logoRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/tenants/me")
      .then((r) => r.json())
      .then((d) => { setData(d); setForm(d); })
      .catch(() => {});
  }, []);

  const set = (field: keyof TenantData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((p) => ({ ...p, [field]: e.target.value }));

  const handleSave = async () => {
    setSaving(true); setMessage(null);
    const res = await fetch("/api/tenants/me", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (res.ok) {
      const updated = await res.json();
      setData(updated); setForm(updated);
      setMessage({ type: "success", text: "Settings saved." });
    } else {
      setMessage({ type: "error", text: "Failed to save. Please try again." });
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoUploading(true); setMessage(null);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload/tenant-logo", { method: "POST", body: fd });
    setLogoUploading(false);
    if (res.ok) {
      const { url } = await res.json();
      const bustedUrl = `${url}?v=${Date.now()}`;
      setForm((p) => ({ ...p, logoUrl: bustedUrl }));
      setData((d) => d ? { ...d, logoUrl: bustedUrl } : d);
      setMessage({ type: "success", text: "Logo uploaded successfully." });
    } else {
      const { error } = await res.json();
      setMessage({ type: "error", text: error ?? "Upload failed." });
    }
    e.target.value = "";
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: "business", label: "Business & Contact" },
    { key: "branding", label: "Branding" },
    { key: "legal", label: "Legal (CIPC & VAT)" },
  ];

  if (!data) {
    return (
      <div className="space-y-4 animate-pulse max-w-2xl">
        <div className="h-10 bg-white rounded-xl border border-[#94A3B8]/20" />
        <div className="h-64 bg-white rounded-xl border border-[#94A3B8]/20" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0B1F33]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
          Business Settings
        </h1>
        <p className="text-sm text-[#94A3B8] mt-1">Manage your company profile, branding, and legal details.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-[#94A3B8]/20">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors -mb-px ${
              tab === t.key ? "border-[#00848B] text-[#00848B]" : "border-transparent text-[#94A3B8] hover:text-[#1E293B]"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Business & Contact tab ── */}
      {tab === "business" && (
        <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-6 space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <Field label="Business name">
              <input type="text" value={form.name ?? ""} onChange={set("name")} placeholder="Your business name" className={inputCls} />
            </Field>
            <Field label="Business email">
              <input type="email" value={form.businessEmail ?? ""} onChange={set("businessEmail")} placeholder="info@yourbusiness.co.za" className={inputCls} />
            </Field>
            <Field label="Phone number">
              <input type="tel" value={form.businessPhone ?? ""} onChange={set("businessPhone")} placeholder="+27 21 000 0000" className={inputCls} />
            </Field>
            <Field label="Website">
              <input type="url" value={form.websiteUrl ?? ""} onChange={set("websiteUrl")} placeholder="https://yourbusiness.co.za" className={inputCls} />
            </Field>
            <Field label="Business address">
              <textarea value={form.businessAddress ?? ""} onChange={set("businessAddress")} rows={3}
                placeholder="Street, suburb, city, province, postal code"
                className={`${inputCls} resize-none`} />
            </Field>
          </div>
        </div>
      )}

      {/* ── Branding tab ── */}
      {tab === "branding" && (
        <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-6 space-y-6">
          {/* Logo */}
          <div className="space-y-3">
            <p className="text-sm font-medium text-[#1E293B]">Logo</p>
            <div className="flex items-center gap-5">
              <div className="w-24 h-24 rounded-xl border-2 border-dashed border-[#94A3B8]/30 flex items-center justify-center bg-[#F8FAFC] overflow-hidden flex-shrink-0">
                {form.logoUrl ? (
                  <Image src={form.logoUrl} alt="Logo" width={96} height={96} className="object-contain w-full h-full p-1" unoptimized />
                ) : (
                  <span className="text-3xl">🏢</span>
                )}
              </div>
              <div className="space-y-2">
                <input ref={logoRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleLogoUpload} />
                <button onClick={() => logoRef.current?.click()} disabled={logoUploading}
                  className="px-4 py-2 rounded-lg border border-[#94A3B8]/30 text-sm text-[#1E293B] hover:border-[#00848B] hover:text-[#00848B] transition-colors disabled:opacity-50">
                  {logoUploading ? "Uploading…" : "Upload logo"}
                </button>
                <p className="text-xs text-[#94A3B8]">JPG, PNG or WEBP. Max 5 MB.<br />Recommended: 400 × 200 px, transparent background.</p>
                {form.logoUrl && (
                  <p className="text-[10px] text-[#94A3B8] font-mono break-all">
                    Public URL: {typeof window !== "undefined" ? `${window.location.origin}${form.logoUrl}` : form.logoUrl}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Colours */}
          <div className="space-y-4 border-t border-[#94A3B8]/10 pt-4">
            <p className="text-sm font-medium text-[#1E293B]">Brand colours</p>
            <div className="grid grid-cols-2 gap-4">
              <ColorField
                label="Primary colour"
                hint="Headers, main buttons, sidebar"
                value={form.primaryColor ?? "#0B1F33"}
                onChange={(v) => setForm((p) => ({ ...p, primaryColor: v }))}
              />
              <ColorField
                label="Accent colour"
                hint="CTAs, alerts, notifications"
                value={form.accentColor ?? "#F59E0B"}
                onChange={(v) => setForm((p) => ({ ...p, accentColor: v }))}
              />
            </div>

            {/* Live preview */}
            <div className="rounded-lg overflow-hidden border border-[#94A3B8]/20 mt-2">
              <div className="h-12 flex items-center px-4 gap-3" style={{ backgroundColor: form.primaryColor ?? "#0B1F33" }}>
                {form.logoUrl ? (
                  <Image src={form.logoUrl} alt="" width={60} height={20} className="object-contain h-5" unoptimized />
                ) : (
                  <span className="text-white font-semibold text-sm">{form.name ?? "Your Business"}</span>
                )}
              </div>
              <div className="bg-white px-4 py-3 flex items-center gap-3">
                <button className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white" style={{ backgroundColor: form.accentColor ?? "#F59E0B" }}>
                  Book Now
                </button>
                <button className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white" style={{ backgroundColor: form.primaryColor ?? "#0B1F33" }}>
                  View Job
                </button>
                <span className="text-xs text-[#94A3B8]">← Live preview</span>
              </div>
            </div>

            <div className="text-xs text-[#94A3B8] bg-[#F8FAFC] rounded-lg p-3 border border-[#94A3B8]/10">
              💡 <strong>Custom domain add-on (R20/month):</strong> Point your own domain to your Service Pilot portal
              and customers will see your branding at <code>https://yourdomain.co.za</code>.
              Contact support to activate.
            </div>
          </div>
        </div>
      )}

      {/* ── Legal tab ── */}
      {tab === "legal" && (
        <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-6 space-y-5">
          <p className="text-xs text-[#94A3B8]">
            These details appear on quotes and invoices sent to your customers. CIPC and VAT numbers
            are verified against the South African Companies and Intellectual Property Commission
            and SARS records respectively.
          </p>

          <Field label="CIPC registration number">
            <input type="text" value={form.cipcNumber ?? ""} onChange={set("cipcNumber")}
              placeholder="e.g. 2019/123456/07" className={inputCls} />
            <p className="text-[10px] text-[#94A3B8] mt-1">Format: YYYY/NNNNNN/NN (as registered with CIPC)</p>
          </Field>

          <Field label="VAT / SARS tax reference number">
            <input type="text" value={form.vatNumber ?? ""} onChange={set("vatNumber")}
              placeholder="e.g. 4123456789" className={inputCls} />
            <p className="text-[10px] text-[#94A3B8] mt-1">
              10-digit VAT number issued by SARS. Leave blank if not VAT-registered.
              All Service Pilot subscription prices exclude 15% VAT.
            </p>
          </Field>

          <div className="rounded-lg bg-[#F8FAFC] border border-[#94A3B8]/10 p-3 text-xs text-[#94A3B8] space-y-1">
            <p>🔒 <strong>POPIA compliance:</strong> These details are stored securely and used only for your own invoicing.</p>
            <p>They are never shared with other tenants or third parties.</p>
          </div>
        </div>
      )}

      {/* Save button */}
      {message && (
        <p className={`text-sm ${message.type === "success" ? "text-[#10B981]" : "text-red-500"}`}>{message.text}</p>
      )}

      {tab !== "branding" || !logoUploading ? (
        <button onClick={handleSave} disabled={saving}
          className="px-6 py-2.5 rounded-lg font-semibold text-sm text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          style={{ backgroundColor: "#F59E0B" }}>
          {saving ? "Saving…" : "Save changes"}
        </button>
      ) : null}
    </div>
  );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-[#1E293B]">{label}</label>
      {children}
    </div>
  );
}

function ColorField({
  label, hint, value, onChange,
}: {
  label: string; hint: string; value: string; onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-[#1E293B]">{label}</label>
      <p className="text-[10px] text-[#94A3B8]">{hint}</p>
      <div className="flex items-center gap-3">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)}
          className="w-10 h-10 rounded-lg border border-[#94A3B8]/30 cursor-pointer p-0.5 bg-white" />
        <div className="flex-1">
          <input type="text" value={value} onChange={(e) => onChange(e.target.value)}
            maxLength={7} placeholder="#000000"
            className="w-full px-3 py-2 rounded-lg border border-[#94A3B8]/40 bg-[#F8FAFC] text-[#1E293B] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[#00848B]" />
        </div>
        <div className="w-10 h-10 rounded-lg border border-[#94A3B8]/20 flex-shrink-0" style={{ backgroundColor: value }} />
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const { data: session } = useSession();
  if (!session) return null;
  return session.user?.role === "super_admin" ? <SuperAdminSettings /> : <TenantSettings />;
}
