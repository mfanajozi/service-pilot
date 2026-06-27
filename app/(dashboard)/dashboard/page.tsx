import { auth } from "@/auth";
import { SubscriptionBanner } from "./_components/SubscriptionBanner";

const stats = [
  { label: "Open Jobs", value: "0", color: "#00848B" },
  { label: "Pending Quotes", value: "0", color: "#F59E0B" },
  { label: "Technicians", value: "0", color: "#0B1F33" },
  { label: "Revenue (month)", value: "R 0", color: "#10B981" },
];

export default async function DashboardPage() {
  const session = await auth();

  return (
    <div className="space-y-6">
      {/* Subscription status banner */}
      <SubscriptionBanner />

      <div>
        <h1
          className="text-2xl font-bold text-[#0B1F33]"
          style={{ fontFamily: "var(--font-space-grotesk)" }}
        >
          Welcome back, {session?.user?.name} 👋
        </h1>
        <p className="text-sm text-[#94A3B8] mt-1">
          Here&apos;s what&apos;s happening with your operations today.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-xl border border-[#94A3B8]/20 p-5"
          >
            <p className="text-sm text-[#94A3B8]">{stat.label}</p>
            <p
              className="text-3xl font-bold mt-1"
              style={{ color: stat.color, fontFamily: "var(--font-space-grotesk)" }}
            >
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Placeholder sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-5">
          <h2
            className="text-sm font-semibold text-[#1E293B] mb-3"
            style={{ fontFamily: "var(--font-space-grotesk)" }}
          >
            Recent Jobs
          </h2>
          <p className="text-sm text-[#94A3B8]">No jobs yet. Create your first booking to get started.</p>
        </div>

        <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-5">
          <h2
            className="text-sm font-semibold text-[#1E293B] mb-3"
            style={{ fontFamily: "var(--font-space-grotesk)" }}
          >
            Upcoming Schedule
          </h2>
          <p className="text-sm text-[#94A3B8]">No scheduled jobs for today.</p>
        </div>
      </div>
    </div>
  );
}
