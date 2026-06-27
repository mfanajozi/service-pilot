"use client";

import { useState } from "react";

const stats = [
  { label: "Total Jobs", value: "0", color: "#0B1F33" },
  { label: "Open", value: "0", color: "#F59E0B" },
  { label: "In Progress", value: "0", color: "#00848B" },
  { label: "Completed", value: "0", color: "#10B981" },
];

const statusColors: Record<string, string> = {
  open: "bg-[#F59E0B]/10 text-[#F59E0B]",
  assigned: "bg-[#00848B]/10 text-[#00848B]",
  in_progress: "bg-blue-100 text-blue-600",
  completed: "bg-[#10B981]/10 text-[#10B981]",
  cancelled: "bg-[#94A3B8]/10 text-[#94A3B8]",
};

export default function JobsPage() {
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
            Jobs
          </h1>
          <p className="text-sm text-[#94A3B8] mt-1">
            Manage and track all service jobs
          </p>
        </div>
        <button
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90 whitespace-nowrap self-start sm:self-auto"
          style={{ backgroundColor: "#F59E0B" }}
        >
          <span>+</span> Create Job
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
        {["all", "open", "assigned", "in_progress", "completed"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors flex-shrink-0 ${
              filter === f
                ? "bg-[#0B1F33] text-white"
                : "bg-white border border-[#94A3B8]/30 text-[#94A3B8] hover:text-[#1E293B]"
            }`}
          >
            {f === "all" ? "All Jobs" : f.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase())}
          </button>
        ))}
      </div>

      {/* Empty state */}
      <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-12 text-center">
        <p className="text-5xl mb-4">🔧</p>
        <h2
          className="text-lg font-semibold text-[#1E293B] mb-2"
          style={{ fontFamily: "var(--font-space-grotesk)" }}
        >
          No jobs yet
        </h2>
        <p className="text-sm text-[#94A3B8] max-w-sm mx-auto mb-5">
          Jobs are created from customer bookings or manually assigned to technicians. Add your first booking to get started.
        </p>
        <a
          href="/dashboard/bookings"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white"
          style={{ backgroundColor: "#00848B" }}
        >
          View Bookings
        </a>
      </div>
    </div>
  );
}
