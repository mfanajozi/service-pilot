"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Suspense } from "react";

interface ServiceType {
  id: string;
  name: string;
  description: string | null;
  durationMinutes: number | null;
  priceRands: number | null;
}

const inputCls =
  "w-full px-3 py-2 rounded-lg border border-[#94A3B8]/40 bg-white text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#00848B] text-sm";

function NewBookingForm({ slug }: { slug: string }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselect = searchParams.get("serviceTypeId");

  const [services, setServices] = useState<ServiceType[]>([]);
  const [form, setForm] = useState({
    serviceTypeId: preselect ?? "",
    scheduledAt: "",
    address: "",
    notes: "",
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch(`/api/service-types?tenantSlug=${slug}`)
      .then((r) => r.json())
      .then((d) => setServices(Array.isArray(d) ? d : []));
  }, [slug]);

  if (status === "loading") {
    return <div className="min-h-screen flex items-center justify-center"><p className="text-[#94A3B8]">Loading…</p></div>;
  }

  if (!session?.user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#F8FAFC]">
        <div className="text-center space-y-4 max-w-sm">
          <p className="text-4xl">🔒</p>
          <h2 className="text-xl font-bold text-[#0B1F33]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
            Sign in to book
          </h2>
          <p className="text-sm text-[#94A3B8]">Create a free account or sign in to complete your booking.</p>
          <div className="flex flex-col gap-3">
            <Link
              href={`/book/${slug}/login`}
              className="block w-full py-2.5 rounded-lg font-semibold text-sm text-white text-center"
              style={{ backgroundColor: "#00848B" }}
            >
              Sign in
            </Link>
            <Link
              href={`/book/${slug}/register`}
              className="block w-full py-2.5 rounded-lg font-semibold text-sm text-[#1E293B] text-center border border-[#94A3B8]/30 hover:border-[#00848B] transition-colors"
            >
              Create account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tenantSlug: slug, ...form }),
    });
    const data = await res.json();
    setSaving(false);
    if (res.ok) {
      router.push(`/book/${slug}/my-bookings?new=${data.referenceNumber}`);
    } else {
      setMsg(data.error ?? "Failed to create booking.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="max-w-lg mx-auto px-6 py-10 space-y-6">
        <div className="flex items-center gap-3">
          <Link href={`/book/${slug}`} className="text-[#94A3B8] hover:text-[#1E293B] text-sm transition-colors">
            ← Back
          </Link>
          <h1 className="text-xl font-bold text-[#0B1F33]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
            New Booking
          </h1>
        </div>

        <div className="bg-white rounded-2xl border border-[#94A3B8]/20 shadow-sm p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            {services.length > 0 && (
              <div className="space-y-1">
                <label className="block text-sm font-medium text-[#1E293B]">Service</label>
                <select
                  value={form.serviceTypeId}
                  onChange={(e) => setForm((p) => ({ ...p, serviceTypeId: e.target.value }))}
                  className={inputCls}
                >
                  <option value="">Select a service</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}{s.priceRands ? ` — R${s.priceRands.toLocaleString()}` : ""}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-sm font-medium text-[#1E293B]">Preferred date & time</label>
              <input
                type="datetime-local"
                value={form.scheduledAt}
                onChange={(e) => setForm((p) => ({ ...p, scheduledAt: e.target.value }))}
                min={new Date().toISOString().slice(0, 16)}
                className={inputCls}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-sm font-medium text-[#1E293B]">Service address</label>
              <input
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                placeholder="Street, suburb, city"
                required
                className={inputCls}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-sm font-medium text-[#1E293B]">Additional notes</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                rows={3}
                placeholder="Describe what you need…"
                className={`${inputCls} resize-none`}
              />
            </div>

            {msg && <p className="text-sm text-red-500">{msg}</p>}

            <button
              type="submit"
              disabled={saving || !form.address}
              className="w-full py-2.5 rounded-lg font-semibold text-sm text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: "#F59E0B" }}
            >
              {saving ? "Submitting…" : "Submit Booking"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function NewBookingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  return (
    <Suspense>
      <NewBookingForm slug={slug} />
    </Suspense>
  );
}
