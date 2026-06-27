"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { HeaderUser } from "./HeaderUser";

interface NavItem {
  href: string;
  label: string;
  icon: string;
}

interface Props {
  navItems: NavItem[];
  userName: string;
  userEmail: string;
  role: string;
  isPlatformUser: boolean;
  platformLabel?: string;
  children: React.ReactNode;
}

export function DashboardShell({
  navItems,
  userName,
  userEmail,
  role,
  isPlatformUser,
  platformLabel,
  children,
}: Props) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);

  const NavContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo row */}
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between flex-shrink-0">
        <Image
          src="/media/logo.png"
          alt="Service Pilot"
          width={110}
          height={34}
          className="object-contain"
        />
        <button
          onClick={() => setOpen(false)}
          className="lg:hidden text-white/50 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          aria-label="Close menu"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {isPlatformUser && platformLabel && (
        <div className="px-4 py-2 flex-shrink-0">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-[#00848B]">
            {platformLabel}
          </span>
        </div>
      )}

      {/* Scrollable nav */}
      <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
              isActive(item.href)
                ? "bg-white/15 text-white font-medium"
                : "text-white/70 hover:text-white hover:bg-white/10"
            }`}
          >
            <span className="text-base leading-none w-5 text-center flex-shrink-0">
              {item.icon}
            </span>
            <span className="truncate">{item.label}</span>
          </Link>
        ))}
      </nav>

      {/* User footer */}
      <div className="px-3 py-4 border-t border-white/10 space-y-1 flex-shrink-0">
        <Link
          href="/dashboard/profile"
          onClick={() => setOpen(false)}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/70 hover:text-white hover:bg-white/10 transition-colors"
        >
          <div className="w-7 h-7 rounded-full bg-[#00848B] flex items-center justify-center text-xs font-bold text-white uppercase flex-shrink-0">
            {userName?.charAt(0) ?? "U"}
          </div>
          <div className="min-w-0">
            <p className="text-white text-xs font-medium truncate">{userName}</p>
            <p className="text-white/40 text-[10px] truncate">{userEmail}</p>
          </div>
        </Link>

        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-white/50 hover:text-white hover:bg-white/10 transition-colors text-left"
        >
          <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[#F8FAFC]">
      {/* Mobile overlay backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50 w-64 flex-shrink-0 bg-[#0B1F33] text-white
          transform transition-transform duration-300 ease-in-out
          ${open ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >
        <NavContent />
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top bar */}
        <header className="h-14 flex-shrink-0 flex items-center px-4 lg:px-6 bg-white border-b border-[#94A3B8]/20 gap-3">
          {/* Hamburger — mobile only */}
          <button
            onClick={() => setOpen(true)}
            className="lg:hidden flex-shrink-0 p-2 rounded-lg text-[#1E293B] hover:bg-[#F8FAFC] transition-colors"
            aria-label="Open navigation"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          {/* Logo — visible on mobile in header */}
          <div className="lg:hidden flex-shrink-0">
            <Image
              src="/media/logo.png"
              alt="Service Pilot"
              width={88}
              height={28}
              className="object-contain"
            />
          </div>

          <div className="ml-auto flex items-center gap-3">
            <span className="hidden sm:inline text-xs px-2 py-1 rounded-full bg-[#0B1F33] text-white font-medium capitalize whitespace-nowrap">
              {role?.replace(/_/g, " ")}
            </span>
            <HeaderUser />
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
