"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";

interface UserProfile {
  id: string;
  username: string;
  email: string;
  role: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  bio: string | null;
  avatarUrl: string | null;
}

export default function ProfilePage() {
  const { data: session } = useSession();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileForm, setProfileForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    bio: "",
  });
  const [profileStatus, setProfileStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [profileMsg, setProfileMsg] = useState("");

  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [pwStatus, setPwStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [pwMsg, setPwMsg] = useState("");

  useEffect(() => {
    fetch("/api/users/me")
      .then((r) => r.json())
      .then((data: UserProfile) => {
        setProfile(data);
        setAvatarUrl(data.avatarUrl);
        setProfileForm({
          firstName: data.firstName ?? "",
          lastName: data.lastName ?? "",
          phone: data.phone ?? "",
          bio: data.bio ?? "",
        });
      });
  }, []);

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setProfileForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileStatus("loading");
    setProfileMsg("");
    try {
      const res = await fetch("/api/users/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileForm),
      });
      if (res.ok) {
        setProfileStatus("success");
        setProfileMsg("Profile updated successfully.");
      } else {
        const data = await res.json();
        setProfileStatus("error");
        setProfileMsg(data.error ?? "Failed to update profile.");
      }
    } catch {
      setProfileStatus("error");
      setProfileMsg("Network error. Please try again.");
    }
  };

  const handleAvatarClick = () => avatarInputRef.current?.click();

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload/user-avatar", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok) {
        const bust = `${data.url}?v=${Date.now()}`;
        setAvatarUrl(bust);
        // Notify the header avatar to re-fetch
        window.dispatchEvent(new Event("avatar-changed"));
      } else {
        alert(data.error ?? "Upload failed.");
      }
    } catch {
      alert("Upload failed. Please try again.");
    } finally {
      setAvatarUploading(false);
      e.target.value = "";
    }
  };

  const handlePwChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPwForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePwSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg("");
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwStatus("error");
      setPwMsg("New passwords do not match.");
      return;
    }
    setPwStatus("loading");
    try {
      const res = await fetch("/api/profile/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: session?.user?.id,
          currentPassword: pwForm.currentPassword,
          newPassword: pwForm.newPassword,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setPwStatus("success");
        setPwMsg("Password updated successfully.");
        setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        setPwStatus("error");
        setPwMsg(data.error ?? "Something went wrong.");
      }
    } catch {
      setPwStatus("error");
      setPwMsg("Network error. Please try again.");
    }
  };

  const displayName = profile
    ? [profile.firstName, profile.lastName].filter(Boolean).join(" ") || profile.username
    : session?.user?.name ?? "User";

  const initials = displayName.charAt(0).toUpperCase();

  const inputCls =
    "w-full px-3 py-2 rounded-lg border border-[#94A3B8]/40 bg-[#F8FAFC] text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#00848B] text-sm";

  return (
    <div className="max-w-lg w-full mx-auto space-y-6">
      <div>
        <h1
          className="text-2xl font-bold text-[#0B1F33]"
          style={{ fontFamily: "var(--font-space-grotesk)" }}
        >
          My Profile
        </h1>
        <p className="text-sm text-[#94A3B8] mt-1">Manage your account settings</p>
      </div>

      {/* Avatar + name header */}
      <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-6">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleAvatarClick}
            disabled={avatarUploading}
            className="relative w-16 h-16 rounded-full overflow-hidden ring-2 ring-[#00848B]/30 hover:ring-[#00848B] transition-all group flex-shrink-0 cursor-pointer"
            title="Click to change avatar"
          >
            {/* eslint-disable @next/next/no-img-element */}
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-[#0B1F33] flex items-center justify-center text-white text-xl font-bold">
                {initials}
              </div>
            )}
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              {avatarUploading ? (
                <span className="text-white text-xs">…</span>
              ) : (
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              )}
            </div>
          </button>
          <input
            ref={avatarInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleAvatarChange}
          />
          <div>
            <p className="font-semibold text-[#1E293B]">{displayName}</p>
            <p className="text-sm text-[#94A3B8]">{profile?.email ?? session?.user?.email}</p>
            <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-[#0B1F33] text-white font-medium capitalize">
              {(profile?.role ?? session?.user?.role)?.replace("_", " ")}
            </span>
          </div>
        </div>
        <p className="text-xs text-[#94A3B8] mt-3">Click the avatar to upload a new photo (JPG, PNG or WebP, max 3 MB)</p>
      </div>

      {/* Personal info */}
      <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-6">
        <h2
          className="text-base font-semibold text-[#1E293B] mb-4"
          style={{ fontFamily: "var(--font-space-grotesk)" }}
        >
          Personal Information
        </h2>

        <form onSubmit={handleProfileSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-[#1E293B]">First name</label>
              <input
                type="text"
                name="firstName"
                value={profileForm.firstName}
                onChange={handleProfileChange}
                placeholder="First name"
                className={inputCls}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-[#1E293B]">Last name</label>
              <input
                type="text"
                name="lastName"
                value={profileForm.lastName}
                onChange={handleProfileChange}
                placeholder="Last name"
                className={inputCls}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#1E293B]">Phone number</label>
            <input
              type="tel"
              name="phone"
              value={profileForm.phone}
              onChange={handleProfileChange}
              placeholder="+27 __ ___ ____"
              className={inputCls}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#1E293B]">Bio</label>
            <textarea
              name="bio"
              value={profileForm.bio}
              onChange={handleProfileChange}
              rows={3}
              placeholder="A short bio about yourself…"
              className={`${inputCls} resize-none`}
            />
          </div>

          {profileMsg && (
            <p className={`text-sm ${profileStatus === "success" ? "text-[#10B981]" : "text-red-500"}`}>
              {profileMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={profileStatus === "loading"}
            className="w-full py-2.5 rounded-lg font-semibold text-sm text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: "#00848B" }}
          >
            {profileStatus === "loading" ? "Saving…" : "Save changes"}
          </button>
        </form>
      </div>

      {/* Change password */}
      <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-6">
        <h2
          className="text-base font-semibold text-[#1E293B] mb-4"
          style={{ fontFamily: "var(--font-space-grotesk)" }}
        >
          Change Password
        </h2>

        <form onSubmit={handlePwSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#1E293B]">Current password</label>
            <input
              type="password"
              name="currentPassword"
              value={pwForm.currentPassword}
              onChange={handlePwChange}
              required
              placeholder="••••••••"
              className={inputCls}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#1E293B]">New password</label>
            <input
              type="password"
              name="newPassword"
              value={pwForm.newPassword}
              onChange={handlePwChange}
              required
              minLength={8}
              placeholder="Min. 8 characters"
              className={inputCls}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#1E293B]">Confirm new password</label>
            <input
              type="password"
              name="confirmPassword"
              value={pwForm.confirmPassword}
              onChange={handlePwChange}
              required
              placeholder="Re-enter new password"
              className={inputCls}
            />
          </div>

          {pwMsg && (
            <p className={`text-sm ${pwStatus === "success" ? "text-[#10B981]" : "text-red-500"}`}>
              {pwMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={pwStatus === "loading"}
            className="w-full py-2.5 rounded-lg font-semibold text-sm text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: "#F59E0B" }}
          >
            {pwStatus === "loading" ? "Updating…" : "Update password"}
          </button>
        </form>
      </div>
    </div>
  );
}
