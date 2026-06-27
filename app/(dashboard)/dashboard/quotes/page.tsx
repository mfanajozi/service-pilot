"use client";

import { useState } from "react";

const stats = [
  { label: "Total Quotes", value: "0", color: "#0B1F33" },
  { label: "Pending Approval", value: "0", color: "#F59E0B" },
  { label: "Approved", value: "0", color: "#10B981" },
  { label: "Month Value", value: "R 0", color: "#00848B" },
];

export default function QuotesPage() {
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
            Quotes
          </h1>
          <p className="text-sm text-[#94A3B8] mt-1">
            Create and manage quotations for customers
          </p>
        </div>
        <button
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90 self-start sm:self-auto whitespace-nowrap"
          style={{ backgroundColor: "#F59E0B" }}
        >
          + Create Quote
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
        {["all", "draft", "sent", "approved", "rejected"].map((f) => (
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

      {/* Empty state */}
      <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-12 text-center">
        <p className="text-5xl mb-4">📋</p>
        <h2
          className="text-lg font-semibold text-[#1E293B] mb-2"
          style={{ fontFamily: "var(--font-space-grotesk)" }}
        >
          No quotes yet
        </h2>
        <p className="text-sm text-[#94A3B8] max-w-sm mx-auto mb-5">
          Quotes are generated from completed job assessments. Once a customer approves a quote, it triggers an invoice automatically.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white"
            style={{ backgroundColor: "#00848B" }}
          >
            Create First Quote
          </button>
          <a
            href="/dashboard/jobs"
            className="px-4 py-2 rounded-lg text-sm font-semibold border border-[#94A3B8]/30 text-[#1E293B] hover:bg-[#F8FAFC] transition-colors"
          >
            View Jobs
          </a>
        </div>
      </div>
    </div>
  );
}
