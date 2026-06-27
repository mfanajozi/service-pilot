"use client";

import { useState, use } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Suspense } from "react";

const inputCls =
  "w-full px-3 py-2 rounded-lg border border-[#94A3B8]/40 bg-white text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#00848B] text-sm";

function LoginForm({ slug }: { slug: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registered = searchParams.get("registered") === "1";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    const result = await signIn("credentials", {
      email, password, redirect: false,
    });
    if (result?.ok) {
      router.push(`/book/${slug}/my-bookings`);
    } else {
      setStatus("error");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#F8FAFC]">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-bold text-[#0B1F33]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
            Sign in
          </h1>
          <p className="text-sm text-[#94A3B8]">Access your bookings</p>
        </div>

        {registered && (
          <div className="bg-[#10B981]/10 text-[#10B981] text-sm px-4 py-3 rounded-lg">
            Account created! Sign in to continue.
          </div>
        )}

        <div className="bg-white rounded-2xl border border-[#94A3B8]/20 shadow-sm p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-[#1E293B]">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
                className={inputCls}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-[#1E293B]">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                autoComplete="current-password"
                className={inputCls}
              />
            </div>

            {status === "error" && (
              <p className="text-sm text-red-500">Invalid email or password.</p>
            )}

            <button
              type="submit"
              disabled={status === "loading"}
              className="w-full py-2.5 rounded-lg font-semibold text-sm text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: "#00848B" }}
            >
              {status === "loading" ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-[#94A3B8]">
          No account yet?{" "}
          <Link href={`/book/${slug}/register`} className="text-[#00848B] font-medium hover:underline">
            Create one free
          </Link>
        </p>
        <p className="text-center text-sm text-[#94A3B8]">
          <Link href={`/book/${slug}`} className="hover:text-[#1E293B] transition-colors">
            ← Back to booking page
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  return (
    <Suspense>
      <LoginForm slug={slug} />
    </Suspense>
  );
}
