"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";

interface Me {
  firstName: string | null;
  lastName: string | null;
  username: string;
  email: string;
  avatarUrl: string | null;
  role: string;
}

export function HeaderUser() {
  const [me, setMe] = useState<Me | null>(null);
  const [avatarBust, setAvatarBust] = useState("");

  const refresh = useCallback(() => {
    fetch("/api/users/me")
      .then((r) => r.json())
      .then((data: Me) => {
        setMe(data);
        // Force re-render of img when avatar changes
        setAvatarBust(`?v=${Date.now()}`);
      });
  }, []);

  useEffect(() => {
    refresh();
    // Listen for avatar-changed event dispatched by the profile page
    window.addEventListener("avatar-changed", refresh);
    return () => window.removeEventListener("avatar-changed", refresh);
  }, [refresh]);

  if (!me) return <div className="w-9 h-9 rounded-full bg-[#F8FAFC] animate-pulse" />;

  const name = [me.firstName, me.lastName].filter(Boolean).join(" ") || me.username;
  const initials = name.charAt(0).toUpperCase();

  return (
    <Link
      href="/dashboard/profile"
      className="flex items-center gap-2.5 hover:opacity-80 transition-opacity"
    >
      <div className="text-right hidden sm:block">
        <p className="text-sm font-medium text-[#1E293B] leading-tight">{name}</p>
        <p className="text-xs text-[#94A3B8] leading-tight">{me.email}</p>
      </div>
      <div className="w-9 h-9 rounded-full overflow-hidden ring-2 ring-[#00848B]/30 flex-shrink-0 bg-[#0B1F33]">
        {/* eslint-disable @next/next/no-img-element */}
        {me.avatarUrl ? (
          <img
            src={`${me.avatarUrl}${avatarBust}`}
            alt={name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white text-sm font-bold">
            {initials}
          </div>
        )}
      </div>
    </Link>
  );
}
