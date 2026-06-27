"use client";

import { useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

const inputCls =
  "w-full px-3 py-2 rounded-lg border border-[#94A3B8]/40 bg-white text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#00848B] text-sm";

export default function CustomerRegisterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();

  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", phone: "", password: "", confirm: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [msg, setMsg] = useState("");

  const set = (field: string) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((p) => ({ ...p, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      setStatus("error");
      setMsg("Passwords do not match.");
      return;
    }
    setStatus("loading");
    setMsg("");

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tenantSlug: slug,
        email: form.email,
        password: form.password,
        firstName: form.firstName,
        lastName: form.lastName,
        phone: form.phone,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatus("error");
      setMsg(data.error ?? "Registration failed.");
      return;
    }

    // Auto sign-in after registration
    const signInResult = await signIn("credentials", {
      email: form.email,
      password: form.password,
      redirect: false,
    });

    if (signInResult?.ok) {
      router.push(`/book/${slug}/my-bookings`);
    } else {
      router.push(`/book/${slug}/login?registered=1`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#F8FAFC]">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-bold text-[#0B1F33]" style={{ fontFamily: "var(--font-space-grotesk)" }}>
            Create your account
          </h1>
          <p className="text-sm text-[#94A3B8]">Register to book services and track your bookings</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#94A3B8]/20 shadow-sm p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#1E293B]">First name</label>
                <input value={form.firstName} onChange={set("firstName")} placeholder="Jane" className={inputCls} />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#1E293B]">Last name</label>
                <input value={form.lastName} onChange={set("lastName")} placeholder="Smith" className={inputCls} />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#1E293B]">Email address</label>
              <input type="email" value={form.email} onChange={set("email")} placeholder="jane@example.com" required className={inputCls} />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#1E293B]">Phone number</label>
              <input type="tel" value={form.phone} onChange={set("phone")} placeholder="+27 82 000 0000" className={inputCls} />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#1E293B]">Password</label>
              <input type="password" value={form.password} onChange={set("password")} placeholder="Min. 8 characters" required minLength={8} className={inputCls} />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#1E293B]">Confirm password</label>
              <input type="password" value={form.confirm} onChange={set("confirm")} placeholder="Re-enter password" required className={inputCls} />
            </div>

            {msg && <p className="text-sm text-red-500">{msg}</p>}

            <button
              type="submit"
              disabled={status === "loading"}
              className="w-full py-2.5 rounded-lg font-semibold text-sm text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: "#F59E0B" }}
            >
              {status === "loading" ? "Creating account…" : "Create account"}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-[#94A3B8]">
          Already have an account?{" "}
          <Link href={`/book/${slug}/login`} className="text-[#00848B] font-medium hover:underline">
            Sign in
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
