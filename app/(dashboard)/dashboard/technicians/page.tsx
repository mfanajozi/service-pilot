"use client";

import { useState } from "react";

const stats = [
  { label: "Total Technicians", value: "0", color: "#0B1F33" },
  { label: "Active Today", value: "0", color: "#10B981" },
  { label: "On a Job", value: "0", color: "#00848B" },
  { label: "Available", value: "0", color: "#F59E0B" },
];

export default function TechniciansPage() {
  const [search, setSearch] = useState("");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1
            className="text-2xl font-bold text-[#0B1F33]"
            style={{ fontFamily: "var(--font-space-grotesk)" }}
          >
            Technicians
          </h1>
          <p className="text-sm text-[#94A3B8] mt-1">
            Manage your field team and their assignments
          </p>
        </div>
        <button
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90 self-start sm:self-auto whitespace-nowrap"
          style={{ backgroundColor: "#F59E0B" }}
        >
          + Invite Technician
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

      {/* Search */}
      <input
        type="search"
        placeholder="Search technicians by name or skill…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full px-3 py-2.5 rounded-lg border border-[#94A3B8]/40 bg-white text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#00848B] text-sm"
      />

      {/* Empty state */}
      <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-12 text-center">
        <p className="text-5xl mb-4">👷</p>
        <h2
          className="text-lg font-semibold text-[#1E293B] mb-2"
          style={{ fontFamily: "var(--font-space-grotesk)" }}
        >
          No technicians yet
        </h2>
        <p className="text-sm text-[#94A3B8] max-w-sm mx-auto mb-5">
          Invite your field technicians. They&apos;ll get access to the mobile PWA to view and update their assigned jobs.
        </p>
        <button
          className="px-4 py-2 rounded-lg text-sm font-semibold text-white"
          style={{ backgroundColor: "#00848B" }}
        >
          Invite First Technician
        </button>
      </div>
    </div>
  );
}
