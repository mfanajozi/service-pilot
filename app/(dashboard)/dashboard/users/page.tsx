"use client";

import { useEffect, useState } from "react";

interface UserRow {
  id: string;
  username: string;
  email: string;
  role: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  bio: string | null;
  avatarUrl: string | null;
  isActive: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  tenant: { id: string; name: string; slug: string } | null;
}

const roleColors: Record<string, string> = {
  super_admin: "#0B1F33",
  platform_manager: "#6366f1",
  tenant_admin: "#00848B",
  technician: "#F59E0B",
  customer: "#94A3B8",
};

const inputCls =
  "w-full px-3 py-2 rounded-lg border border-[#94A3B8]/40 bg-[#F8FAFC] text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#00848B] text-sm";

export default function UsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<UserRow | null>(null);
  const [editForm, setEditForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    bio: "",
    role: "",
    isActive: true,
  });
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  // Password reset state
  const [resetUserId, setResetUserId] = useState<string | null>(null);
  const [newPw, setNewPw] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState("");

  useEffect(() => {
    fetch("/api/users")
      .then((r) => r.json())
      .then((data) => {
        setUsers(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    return (
      u.email.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(q) ||
      (u.firstName ?? "").toLowerCase().includes(q) ||
      (u.lastName ?? "").toLowerCase().includes(q) ||
      (u.tenant?.name ?? "").toLowerCase().includes(q)
    );
  });

  const openEdit = (u: UserRow) => {
    setEditing(u);
    setSaveMsg("");
    setEditForm({
      firstName: u.firstName ?? "",
      lastName: u.lastName ?? "",
      phone: u.phone ?? "",
      bio: u.bio ?? "",
      role: u.role,
      isActive: u.isActive,
    });
  };

  const handleSave = async () => {
    if (!editing) return;
    setSaving(true);
    setSaveMsg("");
    const res = await fetch(`/api/users/${editing.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    });
    const data = await res.json();
    setSaving(false);
    if (res.ok) {
      setUsers((prev) => prev.map((u) => (u.id === editing.id ? { ...u, ...data } : u)));
      setSaveMsg("Saved successfully.");
    } else {
      setSaveMsg(data.error ?? "Failed to save.");
    }
  };

  const handleResetPw = async () => {
    if (!resetUserId || !newPw) return;
    setPwSaving(true);
    setPwMsg("");
    const res = await fetch("/api/profile/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: resetUserId, newPassword: newPw, adminOverride: true }),
    });
    const data = await res.json();
    setPwSaving(false);
    if (res.ok) {
      setPwMsg("Password reset successfully.");
      setNewPw("");
    } else {
      setPwMsg(data.error ?? "Failed to reset password.");
    }
  };

  const displayName = (u: UserRow) =>
    [u.firstName, u.lastName].filter(Boolean).join(" ") || u.username;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0B1F33]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
            Users
          </h1>
          <p className="text-sm text-[#94A3B8] mt-1">All platform users across every business</p>
        </div>
        <span className="text-sm text-[#94A3B8]">{filtered.length} user{filtered.length !== 1 ? "s" : ""}</span>
      </div>

      {/* Search */}
      <input
        type="search"
        placeholder="Search by name, email, or business…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className={inputCls}
      />

      {/* Table */}
      <div className="bg-white rounded-xl border border-[#94A3B8]/20 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#94A3B8]">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#94A3B8]">No users found.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-[#F8FAFC] border-b border-[#94A3B8]/20">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[#94A3B8] uppercase tracking-wide">User</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[#94A3B8] uppercase tracking-wide">Business</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[#94A3B8] uppercase tracking-wide">Role</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[#94A3B8] uppercase tracking-wide">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[#94A3B8] uppercase tracking-wide">Last Login</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#94A3B8]/10">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable @next/next/no-img-element */}
                      <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 bg-[#0B1F33]">
                        {u.avatarUrl ? (
                          <img src={u.avatarUrl} alt={displayName(u)} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-white text-xs font-bold">
                            {displayName(u).charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-[#1E293B]">{displayName(u)}</p>
                        <p className="text-xs text-[#94A3B8]">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#1E293B]">{u.tenant?.name ?? <span className="text-[#94A3B8]">Platform</span>}</td>
                  <td className="px-4 py-3">
                    <span
                      className="text-xs px-2 py-0.5 rounded-full text-white font-medium capitalize"
                      style={{ backgroundColor: roleColors[u.role] ?? "#94A3B8" }}
                    >
                      {u.role.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium ${u.isActive ? "text-[#10B981]" : "text-red-500"}`}>
                      {u.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#94A3B8]">
                    {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString("en-ZA") : "Never"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => { setResetUserId(u.id); setNewPw(""); setPwMsg(""); }}
                        className="text-xs px-2 py-1 rounded-md border border-[#94A3B8]/30 text-[#94A3B8] hover:text-[#1E293B] hover:border-[#1E293B] transition-colors"
                      >
                        Reset PW
                      </button>
                      <button
                        onClick={() => openEdit(u)}
                        className="text-xs px-2 py-1 rounded-md bg-[#0B1F33] text-white hover:bg-[#00848B] transition-colors"
                      >
                        Edit
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Edit drawer/modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-[#1E293B]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
                Edit — {displayName(editing)}
              </h2>
              <button onClick={() => setEditing(null)} className="text-[#94A3B8] hover:text-[#1E293B]">✕</button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#1E293B]">First name</label>
                <input value={editForm.firstName} onChange={(e) => setEditForm(p => ({ ...p, firstName: e.target.value }))} className={inputCls} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#1E293B]">Last name</label>
                <input value={editForm.lastName} onChange={(e) => setEditForm(p => ({ ...p, lastName: e.target.value }))} className={inputCls} />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-[#1E293B]">Phone</label>
              <input value={editForm.phone} onChange={(e) => setEditForm(p => ({ ...p, phone: e.target.value }))} className={inputCls} />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-[#1E293B]">Bio</label>
              <textarea rows={2} value={editForm.bio} onChange={(e) => setEditForm(p => ({ ...p, bio: e.target.value }))} className={`${inputCls} resize-none`} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#1E293B]">Role</label>
                <select value={editForm.role} onChange={(e) => setEditForm(p => ({ ...p, role: e.target.value }))} className={inputCls}>
                  <option value="super_admin">Super Admin</option>
                  <option value="platform_manager">Platform Manager</option>
                  <option value="tenant_admin">Tenant Admin</option>
                  <option value="technician">Technician</option>
                  <option value="customer">Customer</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#1E293B]">Status</label>
                <select value={editForm.isActive ? "true" : "false"} onChange={(e) => setEditForm(p => ({ ...p, isActive: e.target.value === "true" }))} className={inputCls}>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>
            </div>

            {saveMsg && (
              <p className={`text-sm ${saveMsg.includes("success") ? "text-[#10B981]" : "text-red-500"}`}>{saveMsg}</p>
            )}

            <div className="flex gap-3 pt-1">
              <button onClick={() => setEditing(null)} className="flex-1 py-2 rounded-lg border border-[#94A3B8]/30 text-sm text-[#94A3B8] hover:text-[#1E293B] transition-colors">
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-2 rounded-lg bg-[#00848B] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
              >
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Password reset modal */}
      {resetUserId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-[#1E293B]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
                Reset Password
              </h2>
              <button onClick={() => setResetUserId(null)} className="text-[#94A3B8] hover:text-[#1E293B]">✕</button>
            </div>
            <p className="text-sm text-[#94A3B8]">Set a new password for {displayName(users.find(u => u.id === resetUserId)!)}.</p>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#1E293B]">New password</label>
              <input
                type="password"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                placeholder="Min. 8 characters"
                minLength={8}
                className={inputCls}
              />
            </div>
            {pwMsg && (
              <p className={`text-sm ${pwMsg.includes("success") ? "text-[#10B981]" : "text-red-500"}`}>{pwMsg}</p>
            )}
            <div className="flex gap-3">
              <button onClick={() => setResetUserId(null)} className="flex-1 py-2 rounded-lg border border-[#94A3B8]/30 text-sm text-[#94A3B8] hover:text-[#1E293B] transition-colors">
                Cancel
              </button>
              <button
                onClick={handleResetPw}
                disabled={pwSaving || newPw.length < 8}
                className="flex-1 py-2 rounded-lg bg-[#F59E0B] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
              >
                {pwSaving ? "Resetting…" : "Reset Password"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
