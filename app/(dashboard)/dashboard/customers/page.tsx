"use client";

import { useEffect, useState } from "react";

interface Customer {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
  lastLoginAt: string | null;
}

interface BookingRow {
  id: string;
  status: string;
  referenceNumber: string | null;
  scheduledAt: string | null;
  createdAt: string;
  serviceType: { id: string; name: string } | null;
}

const inputCls =
  "w-full px-3 py-2 rounded-lg border border-[#94A3B8]/40 bg-[#F8FAFC] text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#00848B] text-sm";

const statusStyle: Record<string, string> = {
  pending: "bg-[#F59E0B]/10 text-[#F59E0B]",
  confirmed: "bg-[#00848B]/10 text-[#00848B]",
  assigned: "bg-blue-100 text-blue-600",
  in_progress: "bg-purple-100 text-purple-600",
  completed: "bg-[#10B981]/10 text-[#10B981]",
  cancelled: "bg-red-100 text-red-500",
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Customer | null>(null);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  useEffect(() => {
    fetch("/api/users?role=customer")
      .then((r) => r.json())
      .then((d) => {
        const list = Array.isArray(d) ? d.filter((u: Customer & { role: string }) => u.role === "customer") : [];
        setCustomers(list);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const openCustomer = async (c: Customer) => {
    setSelected(c);
    setBookings([]);
    setBookingsLoading(true);
    const res = await fetch(`/api/bookings?customerId=${c.id}`);
    const data = await res.json();
    setBookings(Array.isArray(data) ? data : []);
    setBookingsLoading(false);
  };

  const filtered = customers.filter((c) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      c.email.toLowerCase().includes(q) ||
      (c.firstName ?? "").toLowerCase().includes(q) ||
      (c.lastName ?? "").toLowerCase().includes(q) ||
      (c.phone ?? "").includes(q)
    );
  });

  const displayName = (c: Customer) =>
    [c.firstName, c.lastName].filter(Boolean).join(" ") || c.email;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0B1F33]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
            Customers
          </h1>
          <p className="text-sm text-[#94A3B8] mt-1">Your customer base and booking history</p>
        </div>
        <span className="text-sm text-[#94A3B8]">{customers.length} customer{customers.length !== 1 ? "s" : ""}</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { label: "Total Customers", value: customers.length, color: "#0B1F33" },
          { label: "Active", value: customers.filter((c) => c.isActive).length, color: "#10B981" },
          { label: "This Month", value: customers.filter((c) => new Date(c.createdAt).getMonth() === new Date().getMonth()).length, color: "#F59E0B" },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-[#94A3B8]/20 p-4">
            <p className="text-xs text-[#94A3B8] font-medium">{s.label}</p>
            <p className="text-2xl font-bold mt-1" style={{ color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      <input
        type="search"
        placeholder="Search by name, email, or phone…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className={inputCls}
      />

      <div className="bg-white rounded-xl border border-[#94A3B8]/20 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-[#94A3B8]">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-3xl mb-3">👥</p>
            <p className="font-semibold text-[#1E293B]">No customers yet</p>
            <p className="text-sm text-[#94A3B8] mt-1">
              Customers register themselves through your booking portal or are added when they make a booking.
            </p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-[#F8FAFC] border-b border-[#94A3B8]/10">
              <tr>
                <th className="text-left px-5 py-3 font-medium text-[#94A3B8]">Customer</th>
                <th className="text-left px-5 py-3 font-medium text-[#94A3B8] hidden sm:table-cell">Phone</th>
                <th className="text-left px-5 py-3 font-medium text-[#94A3B8] hidden lg:table-cell">Registered</th>
                <th className="text-left px-5 py-3 font-medium text-[#94A3B8] hidden lg:table-cell">Last Login</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#94A3B8]/10">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-[#1E293B]">{displayName(c)}</p>
                    <p className="text-xs text-[#94A3B8]">{c.email}</p>
                  </td>
                  <td className="px-5 py-3.5 text-[#1E293B] hidden sm:table-cell">
                    {c.phone ?? <span className="text-[#94A3B8]">—</span>}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#94A3B8] hidden lg:table-cell">
                    {new Date(c.createdAt).toLocaleDateString("en-ZA")}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#94A3B8] hidden lg:table-cell">
                    {c.lastLoginAt ? new Date(c.lastLoginAt).toLocaleDateString("en-ZA") : "Never"}
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      onClick={() => openCustomer(c)}
                      className="text-xs px-3 py-1.5 rounded-lg bg-[#0B1F33] text-white hover:bg-[#00848B] transition-colors"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Customer detail modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-[#1E293B]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
                {displayName(selected)}
              </h2>
              <button onClick={() => setSelected(null)} className="text-[#94A3B8] hover:text-[#1E293B]">✕</button>
            </div>

            <div className="space-y-1 text-sm bg-[#F8FAFC] rounded-lg p-3">
              <p><span className="text-[#94A3B8]">Email:</span> {selected.email}</p>
              {selected.phone && <p><span className="text-[#94A3B8]">Phone:</span> {selected.phone}</p>}
              <p><span className="text-[#94A3B8]">Registered:</span> {new Date(selected.createdAt).toLocaleDateString("en-ZA")}</p>
              <p><span className="text-[#94A3B8]">Status:</span>{" "}
                <span className={selected.isActive ? "text-[#10B981]" : "text-red-500"}>
                  {selected.isActive ? "Active" : "Inactive"}
                </span>
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[#1E293B]">Booking History</h3>
              {bookingsLoading ? (
                <p className="text-sm text-[#94A3B8]">Loading…</p>
              ) : bookings.length === 0 ? (
                <p className="text-sm text-[#94A3B8]">No bookings yet.</p>
              ) : (
                <div className="space-y-2">
                  {bookings.map((b) => (
                    <div key={b.id} className="flex items-center justify-between border border-[#94A3B8]/20 rounded-lg px-3 py-2.5">
                      <div>
                        <p className="text-xs font-mono text-[#94A3B8]">{b.referenceNumber}</p>
                        <p className="text-sm font-medium text-[#1E293B]">{b.serviceType?.name ?? "General Service"}</p>
                        {b.scheduledAt && (
                          <p className="text-xs text-[#94A3B8]">
                            {new Date(b.scheduledAt).toLocaleDateString("en-ZA")}
                          </p>
                        )}
                      </div>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${statusStyle[b.status] ?? ""}`}>
                        {b.status.replace(/_/g, " ")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => setSelected(null)}
              className="w-full py-2 rounded-lg border border-[#94A3B8]/30 text-sm text-[#94A3B8] hover:text-[#1E293B] transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
