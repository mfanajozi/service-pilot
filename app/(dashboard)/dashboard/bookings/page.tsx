"use client";

import { useEffect, useState } from "react";

interface BookingRow {
  id: string;
  status: string;
  scheduledAt: string | null;
  address: string | null;
  notes: string | null;
  referenceNumber: string | null;
  createdAt: string;
  serviceType: { id: string; name: string } | null;
  customer: { id: string; email: string; firstName: string | null; lastName: string | null } | null;
}

const statusStyle: Record<string, string> = {
  pending: "bg-[#F59E0B]/10 text-[#F59E0B]",
  confirmed: "bg-[#00848B]/10 text-[#00848B]",
  assigned: "bg-blue-100 text-blue-600",
  in_progress: "bg-purple-100 text-purple-600",
  completed: "bg-[#10B981]/10 text-[#10B981]",
  cancelled: "bg-red-100 text-red-500",
};

const ALL_STATUSES = ["pending", "confirmed", "assigned", "in_progress", "completed", "cancelled"];

const inputCls =
  "w-full px-3 py-2 rounded-lg border border-[#94A3B8]/40 bg-[#F8FAFC] text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#00848B] text-sm";

export default function BookingsPage() {
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<BookingRow | null>(null);
  const [editStatus, setEditStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  useEffect(() => {
    fetch("/api/bookings")
      .then((r) => r.json())
      .then((d) => { setBookings(Array.isArray(d) ? d : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = bookings.filter((b) => {
    if (filter !== "all" && b.status !== filter) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      (b.referenceNumber ?? "").toLowerCase().includes(q) ||
      (b.customer?.email ?? "").toLowerCase().includes(q) ||
      (b.customer?.firstName ?? "").toLowerCase().includes(q) ||
      (b.serviceType?.name ?? "").toLowerCase().includes(q) ||
      (b.address ?? "").toLowerCase().includes(q)
    );
  });

  const stats = {
    total: bookings.length,
    pending: bookings.filter((b) => b.status === "pending").length,
    confirmed: bookings.filter((b) => b.status === "confirmed").length,
    completed: bookings.filter((b) => b.status === "completed").length,
  };

  const customerName = (b: BookingRow) =>
    [b.customer?.firstName, b.customer?.lastName].filter(Boolean).join(" ") ||
    (b.customer?.email ?? "—");

  const openEdit = (b: BookingRow) => {
    setEditing(b);
    setEditStatus(b.status);
    setSaveMsg("");
  };

  const handleUpdateStatus = async () => {
    if (!editing) return;
    setSaving(true);
    const res = await fetch(`/api/bookings/${editing.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: editStatus }),
    });
    setSaving(false);
    if (res.ok) {
      setBookings((prev) => prev.map((b) => b.id === editing.id ? { ...b, status: editStatus } : b));
      setSaveMsg("Status updated.");
    } else {
      setSaveMsg("Failed to update.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0B1F33]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
            Bookings
          </h1>
          <p className="text-sm text-[#94A3B8] mt-1">Manage all customer service requests</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total", value: stats.total, color: "#0B1F33" },
          { label: "Pending", value: stats.pending, color: "#F59E0B" },
          { label: "Confirmed", value: stats.confirmed, color: "#00848B" },
          { label: "Completed", value: stats.completed, color: "#10B981" },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-[#94A3B8]/20 p-4">
            <p className="text-xs text-[#94A3B8] font-medium">{s.label}</p>
            <p className="text-2xl font-bold mt-1" style={{ color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="search"
          placeholder="Search by ref, customer, service, address…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={inputCls}
        />
        <div className="flex gap-2 overflow-x-auto pb-1 flex-shrink-0">
          {["all", ...ALL_STATUSES].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`whitespace-nowrap px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                filter === s
                  ? "bg-[#0B1F33] text-white"
                  : "bg-white border border-[#94A3B8]/20 text-[#94A3B8] hover:text-[#1E293B]"
              }`}
            >
              {s === "all" ? "All" : s.replace(/_/g, " ")}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#94A3B8]/20 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-[#94A3B8]">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-3xl mb-3">📋</p>
            <p className="font-semibold text-[#1E293B]">No bookings found</p>
            <p className="text-sm text-[#94A3B8] mt-1">
              Bookings appear here once customers submit them through your booking portal.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F8FAFC] border-b border-[#94A3B8]/10">
                <tr>
                  <th className="text-left px-5 py-3 font-medium text-[#94A3B8]">Ref</th>
                  <th className="text-left px-5 py-3 font-medium text-[#94A3B8]">Customer</th>
                  <th className="text-left px-5 py-3 font-medium text-[#94A3B8] hidden md:table-cell">Service</th>
                  <th className="text-left px-5 py-3 font-medium text-[#94A3B8] hidden lg:table-cell">Scheduled</th>
                  <th className="text-left px-5 py-3 font-medium text-[#94A3B8]">Status</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#94A3B8]/10">
                {filtered.map((b) => (
                  <tr key={b.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-5 py-3.5">
                      <span className="font-mono text-xs text-[#94A3B8]">{b.referenceNumber ?? "—"}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-[#1E293B]">{customerName(b)}</p>
                      <p className="text-xs text-[#94A3B8]">{b.customer?.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-[#1E293B] hidden md:table-cell">
                      {b.serviceType?.name ?? <span className="text-[#94A3B8]">General</span>}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#94A3B8] hidden lg:table-cell">
                      {b.scheduledAt
                        ? new Date(b.scheduledAt).toLocaleString("en-ZA", { dateStyle: "short", timeStyle: "short" })
                        : "TBC"}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${statusStyle[b.status] ?? ""}`}>
                        {b.status.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        onClick={() => openEdit(b)}
                        className="text-xs px-3 py-1.5 rounded-lg bg-[#0B1F33] text-white hover:bg-[#00848B] transition-colors"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-[#1E293B]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
                Booking {editing.referenceNumber}
              </h2>
              <button onClick={() => setEditing(null)} className="text-[#94A3B8] hover:text-[#1E293B]">✕</button>
            </div>
            <div className="space-y-2 text-sm text-[#1E293B] bg-[#F8FAFC] rounded-lg p-3">
              <p><span className="text-[#94A3B8]">Customer:</span> {customerName(editing)}</p>
              {editing.serviceType && <p><span className="text-[#94A3B8]">Service:</span> {editing.serviceType.name}</p>}
              {editing.address && <p><span className="text-[#94A3B8]">Address:</span> {editing.address}</p>}
              {editing.notes && <p><span className="text-[#94A3B8]">Notes:</span> {editing.notes}</p>}
              {editing.scheduledAt && (
                <p><span className="text-[#94A3B8]">Scheduled:</span>{" "}
                  {new Date(editing.scheduledAt).toLocaleString("en-ZA", { dateStyle: "medium", timeStyle: "short" })}
                </p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#1E293B]">Update status</label>
              <select value={editStatus} onChange={(e) => setEditStatus(e.target.value)} className={inputCls}>
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
                ))}
              </select>
            </div>
            {saveMsg && <p className="text-sm text-[#10B981]">{saveMsg}</p>}
            <div className="flex gap-3">
              <button onClick={() => setEditing(null)} className="flex-1 py-2 rounded-lg border border-[#94A3B8]/30 text-sm text-[#94A3B8]">
                Close
              </button>
              <button
                onClick={handleUpdateStatus}
                disabled={saving}
                className="flex-1 py-2 rounded-lg bg-[#00848B] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50"
              >
                {saving ? "Saving…" : "Update Status"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
