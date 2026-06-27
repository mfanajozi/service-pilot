import Image from "next/image";
import Link from "next/link";
import { signIn } from "@/auth";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";

async function loginAction(formData: FormData) {
  "use server";
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: "/dashboard",
    });
  } catch (err) {
    if (err instanceof AuthError) {
      redirect(`/?error=invalid`);
    }
    throw err;
  }
}

export default function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <main className="min-h-screen flex">
      {/* Left — gradient hero */}
      <div
        className="hidden lg:flex flex-col justify-between w-1/2 p-12"
        style={{ background: "linear-gradient(135deg, #0B1F33 0%, #00848B 100%)" }}
      >
        <div>
          <Image
            src="/media/logo.png"
            alt="Service Pilot"
            width={180}
            height={60}
            priority
            className="object-contain"
          />
        </div>

        <div className="space-y-4">
          <h1
            className="text-4xl font-bold text-white leading-tight"
            style={{ fontFamily: "var(--font-space-grotesk)" }}
          >
            Field service,<br />fully automated.
          </h1>
          <p className="text-lg text-white/70">
            Bookings, dispatch, jobs, quotes and payments — in one platform.
          </p>
        </div>

        <p className="text-white/40 text-sm">
          © {new Date().getFullYear()} Service Pilot. All rights reserved.
        </p>
      </div>

      {/* Right — login form */}
      <div className="flex flex-col justify-center items-center w-full lg:w-1/2 p-8 bg-[#F8FAFC]">
        <div className="mb-8 lg:hidden">
          <Image
            src="/media/logo.png"
            alt="Service Pilot"
            width={140}
            height={46}
            priority
            className="object-contain"
          />
        </div>

        <div className="w-full max-w-sm space-y-6">
          <div className="space-y-1">
            <h2
              className="text-2xl font-semibold text-[#1E293B]"
              style={{ fontFamily: "var(--font-space-grotesk)" }}
            >
              Sign in
            </h2>
            <p className="text-sm text-[#94A3B8]">Enter your credentials to continue</p>
          </div>

          <form action={loginAction} className="space-y-4">
            <div className="space-y-1">
              <label htmlFor="email" className="block text-sm font-medium text-[#1E293B]">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
                className="w-full px-3 py-2 rounded-lg border border-[#94A3B8]/40 bg-white text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#00848B] text-sm"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-sm font-medium text-[#1E293B]">
                  Password
                </label>
                <Link href="/forgot-password" className="text-xs text-[#00848B] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                placeholder="••••••••"
                className="w-full px-3 py-2 rounded-lg border border-[#94A3B8]/40 bg-white text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#00848B] text-sm"
              />
            </div>

            <ErrorMessage searchParams={searchParams} />

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg font-semibold text-sm text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: "#F59E0B" }}
            >
              Sign in
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

async function ErrorMessage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  if (!params.error) return null;
  return (
    <p className="text-sm text-red-500">Invalid email or password. Please try again.</p>
  );
}
