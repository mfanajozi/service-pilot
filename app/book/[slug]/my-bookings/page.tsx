"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { signOut } from "next-auth/react";

interface Booking {
  id: string;
  status: string;
  scheduledAt: string | null;
  address: string | null;
  notes: string | null;
  referenceNumber: string | null;
  createdAt: string;
  serviceType: { id: string; name: string } | null;
}

const statusStyle: Record<string, string> = {
  pending: "bg-[#F59E0B]/10 text-[#F59E0B]",
  confirmed: "bg-[#00848B]/10 text-[#00848B]",
  assigned: "bg-blue-100 text-blue-600",
  in_progress: "bg-purple-100 text-purple-600",
  completed: "bg-[#10B981]/10 text-[#10B981]",
  cancelled: "bg-red-100 text-red-500",
};

function MyBookingsContent({ slug }: { slug: string }) {
  const { data: session, status } = useSession();
  const searchParams = useSearchParams();
  const newRef = searchParams.get("new");

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.user?.role === "customer") {
      fetch("/api/bookings")
        .then((r) => r.json())
        .then((d) => { setBookings(Array.isArray(d) ? d : []); setLoading(false); })
        .catch(() => setLoading(false));
    }
  }, [session]);

  if (status === "loading") {
    return <div className="min-h-screen flex items-center justify-center"><p className="text-[#94A3B8]">Loading…</p></div>;
  }

  if (!session?.user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#F8FAFC]">
        <div className="text-center space-y-4 max-w-sm">
          <p className="text-4xl">🔒</p>
          <h2 className="text-xl font-bold text-[#0B1F33]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
            Sign in to view your bookings
          </h2>
          <div className="flex flex-col gap-3">
            <Link
              href={`/book/${slug}/login`}
              className="block w-full py-2.5 rounded-lg font-semibold text-sm text-white text-center"
              style={{ backgroundColor: "#00848B" }}
            >
              Sign in
            </Link>
            <Link
              href={`/book/${slug}/register`}
              className="block w-full py-2.5 rounded-lg font-semibold text-sm text-[#1E293B] text-center border border-[#94A3B8]/30"
            >
              Create account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const displayName = [session.user.name].filter(Boolean).join(" ") || (session.user.email ?? "Customer");

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <Link href={`/book/${slug}`} className="text-[#94A3B8] hover:text-[#1E293B] text-sm transition-colors">
              ← Home
            </Link>
            <h1 className="text-xl font-bold text-[#0B1F33] mt-1" style={{ fontFamily: "var(--font-space-grotesk)" }}>
              My Bookings
            </h1>
            <p className="text-xs text-[#94A3B8]">{session.user.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={`/book/${slug}/new`}
              className="text-xs px-3 py-2 rounded-lg text-white font-semibold hover:opacity-90 transition-opacity"
              style={{ backgroundColor: "#F59E0B" }}
            >
              + New Booking
            </Link>
            <button
              onClick={() => signOut({ callbackUrl: `/book/${slug}` })}
              className="text-xs text-[#94A3B8] hover:text-[#1E293B] transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>

        {/* Success banner */}
        {newRef && (
          <div className="bg-[#10B981]/10 border border-[#10B981]/20 text-[#10B981] text-sm px-4 py-3 rounded-lg">
            Booking <strong>{newRef}</strong> submitted! We will confirm your appointment shortly.
          </div>
        )}

        {/* Bookings list */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-24 bg-white rounded-xl border border-[#94A3B8]/20 animate-pulse" />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-12 text-center">
            <p className="text-3xl mb-3">📋</p>
            <p className="font-semibold text-[#1E293B]">No bookings yet</p>
            <p className="text-sm text-[#94A3B8] mt-1">Book your first service to get started.</p>
            <Link
              href={`/book/${slug}/new`}
              className="inline-block mt-4 px-5 py-2 rounded-lg text-sm font-semibold text-white"
              style={{ backgroundColor: "#F59E0B" }}
            >
              Book a Service
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map((b) => (
              <div key={b.id} className="bg-white rounded-xl border border-[#94A3B8]/20 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono text-[#94A3B8]">{b.referenceNumber}</span>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${statusStyle[b.status] ?? "bg-[#94A3B8]/10 text-[#94A3B8]"}`}>
                        {b.status.replace(/_/g, " ")}
                      </span>
                    </div>
                    <p className="font-semibold text-[#1E293B] text-sm">
                      {b.serviceType?.name ?? "General Service"}
                    </p>
                    {b.address && <p className="text-xs text-[#94A3B8] truncate">{b.address}</p>}
                    {b.scheduledAt && (
                      <p className="text-xs text-[#1E293B]">
                        📅 {new Date(b.scheduledAt).toLocaleString("en-ZA", { dateStyle: "medium", timeStyle: "short" })}
                      </p>
                    )}
                    {b.notes && <p className="text-xs text-[#94A3B8] italic">{b.notes}</p>}
                  </div>
                  <p className="text-xs text-[#94A3B8] whitespace-nowrap flex-shrink-0">
                    {new Date(b.createdAt).toLocaleDateString("en-ZA")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function MyBookingsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  return (
    <Suspense>
      <MyBookingsContent slug={slug} />
    </Suspense>
  );
}
