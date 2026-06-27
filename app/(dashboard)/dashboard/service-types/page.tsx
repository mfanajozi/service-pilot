"use client";

import { useEffect, useState } from "react";

interface ServiceType {
  id: string;
  name: string;
  description: string | null;
  durationMinutes: number | null;
  priceRands: number | null;
  isActive: boolean;
}

const inputCls =
  "w-full px-3 py-2 rounded-lg border border-[#94A3B8]/40 bg-[#F8FAFC] text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#00848B] text-sm";

const blank = { name: "", description: "", durationMinutes: 60, priceRands: "", isActive: true };

export default function ServiceTypesPage() {
  const [services, setServices] = useState<ServiceType[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ ...blank });
  const [editing, setEditing] = useState<ServiceType | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/service-types")
      .then((r) => r.json())
      .then((d) => { setServices(Array.isArray(d) ? d : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...blank });
    setMsg(null);
    setShowForm(true);
  };

  const openEdit = (s: ServiceType) => {
    setEditing(s);
    setForm({
      name: s.name,
      description: s.description ?? "",
      durationMinutes: s.durationMinutes ?? 60,
      priceRands: s.priceRands != null ? String(s.priceRands) : "",
      isActive: s.isActive,
    });
    setMsg(null);
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) { setMsg({ type: "error", text: "Name is required." }); return; }
    setSaving(true);
    setMsg(null);

    const payload = {
      name: form.name,
      description: form.description || null,
      durationMinutes: Number(form.durationMinutes) || 60,
      priceRands: form.priceRands !== "" ? Number(form.priceRands) : null,
      isActive: form.isActive,
    };

    const res = editing
      ? await fetch(`/api/service-types/${editing.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      : await fetch("/api/service-types", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

    const data = await res.json();
    setSaving(false);
    if (res.ok) {
      if (editing) {
        setServices((prev) => prev.map((s) => s.id === editing.id ? data : s));
      } else {
        setServices((prev) => [data, ...prev]);
      }
      setMsg({ type: "success", text: editing ? "Service updated." : "Service created." });
      setTimeout(() => { setShowForm(false); setMsg(null); }, 1000);
    } else {
      setMsg({ type: "error", text: data.error ?? "Failed to save." });
    }
  };

  const handleToggle = async (s: ServiceType) => {
    const res = await fetch(`/api/service-types/${s.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !s.isActive }),
    });
    if (res.ok) {
      setServices((prev) => prev.map((x) => x.id === s.id ? { ...x, isActive: !x.isActive } : x));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0B1F33]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
            Services
          </h1>
          <p className="text-sm text-[#94A3B8] mt-1">
            Services displayed on your customer booking page
          </p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2 rounded-lg text-sm font-semibold text-white hover:opacity-90 transition-opacity"
          style={{ backgroundColor: "#F59E0B" }}
        >
          + Add Service
        </button>
      </div>

      {loading ? (
        <div className="p-10 text-center text-sm text-[#94A3B8]">Loading…</div>
      ) : services.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-12 text-center">
          <p className="text-4xl mb-3">🛠️</p>
          <p className="font-semibold text-[#1E293B]">No services yet</p>
          <p className="text-sm text-[#94A3B8] mt-1 mb-5">
            Add services to display them on your customer booking portal and let customers select what they need.
          </p>
          <button
            onClick={openCreate}
            className="px-5 py-2 rounded-lg text-sm font-semibold text-white"
            style={{ backgroundColor: "#F59E0B" }}
          >
            + Add First Service
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#94A3B8]/20 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[#F8FAFC] border-b border-[#94A3B8]/10">
              <tr>
                <th className="text-left px-5 py-3 font-medium text-[#94A3B8]">Service</th>
                <th className="text-left px-5 py-3 font-medium text-[#94A3B8] hidden sm:table-cell">Duration</th>
                <th className="text-left px-5 py-3 font-medium text-[#94A3B8] hidden sm:table-cell">Price</th>
                <th className="text-left px-5 py-3 font-medium text-[#94A3B8]">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#94A3B8]/10">
              {services.map((s) => (
                <tr key={s.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-[#1E293B]">{s.name}</p>
                    {s.description && <p className="text-xs text-[#94A3B8] mt-0.5 line-clamp-1">{s.description}</p>}
                  </td>
                  <td className="px-5 py-3.5 text-[#1E293B] hidden sm:table-cell">
                    {s.durationMinutes ?? 60} min
                  </td>
                  <td className="px-5 py-3.5 hidden sm:table-cell">
                    {s.priceRands != null
                      ? <span className="font-semibold text-[#1E293B]">R{s.priceRands.toLocaleString()}</span>
                      : <span className="text-[#94A3B8]">On quote</span>
                    }
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      onClick={() => handleToggle(s)}
                      className={`text-xs font-medium px-2 py-0.5 rounded-full transition-colors ${
                        s.isActive
                          ? "bg-[#10B981]/10 text-[#10B981] hover:bg-red-100 hover:text-red-500"
                          : "bg-red-100 text-red-500 hover:bg-[#10B981]/10 hover:text-[#10B981]"
                      }`}
                    >
                      {s.isActive ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      onClick={() => openEdit(s)}
                      className="text-xs px-3 py-1.5 rounded-lg bg-[#0B1F33] text-white hover:bg-[#00848B] transition-colors"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-[#1E293B]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
                {editing ? "Edit Service" : "Add Service"}
              </h2>
              <button onClick={() => setShowForm(false)} className="text-[#94A3B8] hover:text-[#1E293B]">✕</button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#1E293B]">Service name *</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Geyser Replacement"
                  className={inputCls}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-[#1E293B]">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Brief description shown to customers…"
                  rows={2}
                  className={`${inputCls} resize-none`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#1E293B]">Duration (minutes)</label>
                  <input
                    type="number"
                    min={15}
                    step={15}
                    value={form.durationMinutes}
                    onChange={(e) => setForm((p) => ({ ...p, durationMinutes: Number(e.target.value) }))}
                    className={inputCls}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#1E293B]">Price (R)</label>
                  <input
                    type="number"
                    min={0}
                    step={50}
                    value={form.priceRands}
                    onChange={(e) => setForm((p) => ({ ...p, priceRands: e.target.value }))}
                    placeholder="Leave blank = on quote"
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={form.isActive}
                  onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                  className="w-4 h-4 rounded accent-[#00848B]"
                />
                <label htmlFor="isActive" className="text-sm text-[#1E293B]">Visible on booking portal</label>
              </div>
            </div>

            {msg && (
              <p className={`text-sm ${msg.type === "success" ? "text-[#10B981]" : "text-red-500"}`}>{msg.text}</p>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setShowForm(false)}
                className="flex-1 py-2 rounded-lg border border-[#94A3B8]/30 text-sm text-[#94A3B8]"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-2 rounded-lg bg-[#00848B] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50"
              >
                {saving ? "Saving…" : editing ? "Save Changes" : "Add Service"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
