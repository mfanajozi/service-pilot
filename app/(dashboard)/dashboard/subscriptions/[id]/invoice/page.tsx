"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";

interface InvoiceData {
  id: string;
  billingCycle: string;
  status: string;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  createdAt: string;
  tenant: {
    name: string;
    businessEmail: string | null;
    businessPhone: string | null;
    businessAddress: string | null;
    vatNumber: string | null;
  };
  plan: {
    name: string;
    monthlyPriceCents: number;
    annualPriceCents: number;
  };
}

const fmt = (cents: number) =>
  new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR" }).format(cents / 100);

const fmtDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-ZA", { day: "2-digit", month: "long", year: "numeric" }) : "—";

const VAT_RATE = 0.15;

export default function InvoicePage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<InvoiceData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/subscriptions/${id}`)
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); });
  }, [id]);

  if (loading) return <div className="p-8 text-sm text-[#94A3B8]">Loading invoice…</div>;
  if (!data) return <div className="p-8 text-sm text-red-500">Invoice not found.</div>;

  const isAnnual = data.billingCycle === "annual";
  const unitCents = isAnnual ? data.plan.annualPriceCents * 12 : data.plan.monthlyPriceCents;
  const subtotalCents = unitCents;
  const vatCents = Math.round(subtotalCents * VAT_RATE);
  const totalCents = subtotalCents + vatCents;

  const invoiceNumber = `INV-${new Date(data.createdAt).getFullYear()}-${data.id.slice(0, 8).toUpperCase()}`;
  const issueDate = fmtDate(new Date().toISOString());
  const dueDate = fmtDate(data.currentPeriodEnd);

  return (
    <div className="space-y-4">
      {/* Actions */}
      <div className="flex items-center justify-between print:hidden">
        <button
          onClick={() => window.history.back()}
          className="text-sm text-[#94A3B8] hover:text-[#1E293B] transition-colors"
        >
          ← Back
        </button>
        <button
          onClick={() => window.print()}
          className="px-4 py-2 rounded-lg bg-[#0B1F33] text-white text-sm font-semibold hover:bg-[#00848B] transition-colors"
        >
          Print / Save PDF
        </button>
      </div>

      {/* Invoice */}
      <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-8 max-w-2xl mx-auto print:max-w-full print:border-0 print:shadow-none">
        {/* Header */}
        <div className="flex items-start justify-between pb-6 border-b border-[#94A3B8]/20">
          <div>
            <Image src="/media/logo.png" alt="Service Pilot" width={120} height={36} className="object-contain mb-2" />
            <p className="text-xs text-[#94A3B8]">Service Pilot (Pty) Ltd</p>
            <p className="text-xs text-[#94A3B8]">South Africa</p>
            <p className="text-xs text-[#94A3B8]">support@servicepilot.co.za</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-[#0B1F33]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
              TAX INVOICE
            </p>
            <p className="text-sm font-semibold text-[#1E293B] mt-1">{invoiceNumber}</p>
            <p className="text-xs text-[#94A3B8] mt-1">Issue date: {issueDate}</p>
            <p className="text-xs text-[#94A3B8]">Due date: {dueDate}</p>
          </div>
        </div>

        {/* Bill to */}
        <div className="py-5 border-b border-[#94A3B8]/20">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#94A3B8] mb-2">Bill To</p>
          <p className="font-semibold text-[#1E293B]">{data.tenant.name}</p>
          {data.tenant.businessEmail && <p className="text-sm text-[#94A3B8]">{data.tenant.businessEmail}</p>}
          {data.tenant.businessPhone && <p className="text-sm text-[#94A3B8]">{data.tenant.businessPhone}</p>}
          {data.tenant.businessAddress && <p className="text-sm text-[#94A3B8]">{data.tenant.businessAddress}</p>}
          {data.tenant.vatNumber && <p className="text-sm text-[#94A3B8]">VAT: {data.tenant.vatNumber}</p>}
        </div>

        {/* Billing period */}
        {data.currentPeriodStart && (
          <div className="py-4 border-b border-[#94A3B8]/20 flex gap-8">
            <div>
              <p className="text-xs text-[#94A3B8]">Period Start</p>
              <p className="text-sm font-medium text-[#1E293B]">{fmtDate(data.currentPeriodStart)}</p>
            </div>
            <div>
              <p className="text-xs text-[#94A3B8]">Period End</p>
              <p className="text-sm font-medium text-[#1E293B]">{fmtDate(data.currentPeriodEnd)}</p>
            </div>
          </div>
        )}

        {/* Line items */}
        <table className="w-full my-5">
          <thead>
            <tr className="text-xs font-semibold uppercase tracking-wide text-[#94A3B8]">
              <th className="text-left pb-3">Description</th>
              <th className="text-right pb-3">Qty</th>
              <th className="text-right pb-3">Unit Price</th>
              <th className="text-right pb-3">Amount</th>
            </tr>
          </thead>
          <tbody className="border-t border-[#94A3B8]/20">
            <tr>
              <td className="py-3 text-sm text-[#1E293B]">
                {data.plan.name} Plan — {isAnnual ? "Annual" : "Monthly"} Subscription
              </td>
              <td className="py-3 text-sm text-[#1E293B] text-right">1</td>
              <td className="py-3 text-sm text-[#1E293B] text-right">{fmt(unitCents)}</td>
              <td className="py-3 text-sm font-medium text-[#1E293B] text-right">{fmt(subtotalCents)}</td>
            </tr>
          </tbody>
        </table>

        {/* Totals */}
        <div className="border-t border-[#94A3B8]/20 pt-4 space-y-2">
          <div className="flex justify-between text-sm text-[#94A3B8]">
            <span>Subtotal (excl. VAT)</span>
            <span>{fmt(subtotalCents)}</span>
          </div>
          <div className="flex justify-between text-sm text-[#94A3B8]">
            <span>VAT (15%)</span>
            <span>{fmt(vatCents)}</span>
          </div>
          <div className="flex justify-between text-base font-bold text-[#1E293B] pt-2 border-t border-[#94A3B8]/20">
            <span>Total Due (incl. VAT)</span>
            <span style={{ color: "#0B1F33" }}>{fmt(totalCents)}</span>
          </div>
        </div>

        {/* Payment instructions */}
        <div className="mt-6 p-4 rounded-lg bg-[#F8FAFC] border border-[#94A3B8]/20">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#94A3B8] mb-2">Payment Instructions</p>
          <p className="text-xs text-[#94A3B8]">
            Please use the invoice number <strong>{invoiceNumber}</strong> as your payment reference.
            Payment is due by <strong>{dueDate}</strong>. Contact <strong>billing@servicepilot.co.za</strong> for any queries.
          </p>
        </div>

        <p className="text-xs text-[#94A3B8] text-center mt-6">
          Thank you for your business. This is a computer-generated invoice — no signature required.
        </p>
      </div>
    </div>
  );
}
