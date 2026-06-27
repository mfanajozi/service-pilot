"use client";

import { useState } from "react";

const stats = [
  { label: "Total Collected", value: "R 0", color: "#10B981" },
  { label: "Pending", value: "R 0", color: "#F59E0B" },
  { label: "This Month", value: "R 0", color: "#00848B" },
  { label: "Overdue", value: "R 0", color: "#ef4444" },
];

export default function PaymentsPage() {
  const [filter, setFilter] = useState("all");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1
            className="text-2xl font-bold text-[#0B1F33]"
            style={{ fontFamily: "var(--font-space-grotesk)" }}
          >
            Payments
          </h1>
          <p className="text-sm text-[#94A3B8] mt-1">
            Track invoices, payments, and outstanding balances
          </p>
        </div>
        <button
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90 self-start sm:self-auto whitespace-nowrap"
          style={{ backgroundColor: "#F59E0B" }}
        >
          + Record Payment
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-xl border border-[#94A3B8]/20 p-4 lg:p-5"
          >
            <p className="text-sm text-[#94A3B8]">{stat.label}</p>
            <p
              className="text-2xl lg:text-3xl font-bold mt-1"
              style={{ color: stat.color, fontFamily: "var(--font-space-grotesk)" }}
            >
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {["all", "paid", "pending", "overdue", "refunded"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors flex-shrink-0 ${
              filter === f
                ? "bg-[#0B1F33] text-white"
                : "bg-white border border-[#94A3B8]/30 text-[#94A3B8] hover:text-[#1E293B]"
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-5">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-2xl">💳</span>
            <div>
              <p className="text-sm font-semibold text-[#1E293B]">PayFast</p>
              <p className="text-xs text-[#94A3B8]">Online card payments</p>
            </div>
          </div>
          <p className="text-xs text-[#94A3B8]">Not yet configured</p>
          <button className="mt-3 text-xs text-[#00848B] font-medium hover:underline">
            Configure →
          </button>
        </div>

        <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-5">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-2xl">🏦</span>
            <div>
              <p className="text-sm font-semibold text-[#1E293B]">Ozow</p>
              <p className="text-xs text-[#94A3B8]">Instant EFT payments</p>
            </div>
          </div>
          <p className="text-xs text-[#94A3B8]">Not yet configured</p>
          <button className="mt-3 text-xs text-[#00848B] font-medium hover:underline">
            Configure →
          </button>
        </div>

        <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-5">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-2xl">🧾</span>
            <div>
              <p className="text-sm font-semibold text-[#1E293B]">Manual / Cash</p>
              <p className="text-xs text-[#94A3B8]">Record payments manually</p>
            </div>
          </div>
          <p className="text-xs text-[#94A3B8]">Always available</p>
          <button className="mt-3 text-xs text-[#00848B] font-medium hover:underline">
            Record payment →
          </button>
        </div>
      </div>

      {/* Empty state */}
      <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-12 text-center">
        <p className="text-5xl mb-4">💵</p>
        <h2
          className="text-lg font-semibold text-[#1E293B] mb-2"
          style={{ fontFamily: "var(--font-space-grotesk)" }}
        >
          No payments yet
        </h2>
        <p className="text-sm text-[#94A3B8] max-w-sm mx-auto">
          Payments appear here when customers pay their invoices, or when you record manual payments. Approve a quote to generate the first invoice.
        </p>
      </div>
    </div>
  );
}
