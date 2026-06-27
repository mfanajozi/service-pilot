import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { tenants, users } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import Link from "next/link";

const businessTypeLabel: Record<string, string> = {
  plumbing: "Plumbing",
  electrical: "Electrical",
  hvac: "HVAC / Aircon",
  pest_control: "Pest Control",
  cleaning: "Cleaning",
  landscaping: "Landscaping",
  security: "Security",
  general_maintenance: "General Maintenance",
  other: "Other",
};

const statusColour: Record<string, string> = {
  active: "bg-[#10B981]/10 text-[#10B981]",
  trial: "bg-[#F59E0B]/10 text-[#F59E0B]",
  suspended: "bg-red-100 text-red-600",
};

const isPlatformUser = (role?: string) =>
  role === "super_admin" || role === "platform_manager";

export default async function TenantsPage() {
  const session = await auth();
  if (!isPlatformUser(session?.user?.role)) redirect("/dashboard");

  const rows = await db
    .select({
      id: tenants.id,
      name: tenants.name,
      slug: tenants.slug,
      businessType: tenants.businessType,
      businessEmail: tenants.businessEmail,
      status: tenants.status,
      onboardingDone: tenants.onboardingDone,
      createdAt: tenants.createdAt,
    })
    .from(tenants)
    .orderBy(tenants.createdAt);

  // Count users per tenant
  const userCounts = await db
    .select({ tenantId: users.tenantId, count: sql<number>`count(*)` })
    .from(users)
    .groupBy(users.tenantId);

  const countMap = Object.fromEntries(
    userCounts.map((r) => [r.tenantId, Number(r.count)])
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="text-2xl font-bold text-[#0B1F33]"
            style={{ fontFamily: "var(--font-space-grotesk)" }}
          >
            Businesses
          </h1>
          <p className="text-sm text-[#94A3B8] mt-1">
            {rows.length} tenant{rows.length !== 1 ? "s" : ""} on the platform
          </p>
        </div>

        <Link
          href="/dashboard/tenants/new"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90"
          style={{ backgroundColor: "#F59E0B" }}
        >
          + Add Business
        </Link>
      </div>

      {rows.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-12 text-center">
          <p className="text-4xl mb-3">🏢</p>
          <p className="font-semibold text-[#1E293B]">No businesses yet</p>
          <p className="text-sm text-[#94A3B8] mt-1">Add your first tenant to get started.</p>
          <Link
            href="/dashboard/tenants/new"
            className="inline-flex mt-4 items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white"
            style={{ backgroundColor: "#F59E0B" }}
          >
            + Add Business
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#94A3B8]/20 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#94A3B8]/10 bg-[#F8FAFC]">
                <th className="text-left px-5 py-3 font-medium text-[#94A3B8]">Business</th>
                <th className="text-left px-5 py-3 font-medium text-[#94A3B8] hidden md:table-cell">Booking URL</th>
                <th className="text-left px-5 py-3 font-medium text-[#94A3B8] hidden lg:table-cell">Type</th>
                <th className="text-left px-5 py-3 font-medium text-[#94A3B8]">Status</th>
                <th className="text-left px-5 py-3 font-medium text-[#94A3B8] hidden sm:table-cell">Users</th>
                <th className="text-left px-5 py-3 font-medium text-[#94A3B8] hidden lg:table-cell">Joined</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#94A3B8]/10">
              {rows.map((t) => (
                <tr key={t.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-[#1E293B]">{t.name}</p>
                    <p className="text-xs text-[#94A3B8]">{t.businessEmail ?? t.slug}</p>
                  </td>
                  <td className="px-5 py-3.5 hidden md:table-cell">
                    <Link
                      href={`/book/${t.slug}`}
                      target="_blank"
                      className="text-xs font-mono text-[#00848B] hover:underline"
                    >
                      /book/{t.slug}
                    </Link>
                  </td>
                  <td className="px-5 py-3.5 text-[#1E293B] hidden lg:table-cell">
                    {businessTypeLabel[t.businessType ?? "other"] ?? "Other"}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium capitalize ${statusColour[t.status] ?? ""}`}
                    >
                      {t.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-[#1E293B] hidden sm:table-cell">{countMap[t.id] ?? 0}</td>
                  <td className="px-5 py-3.5 text-[#94A3B8] hidden lg:table-cell">
                    {new Date(t.createdAt).toLocaleDateString("en-ZA")}
                  </td>
                  <td className="px-5 py-3.5">
                    <Link
                      href={`/dashboard/tenants/${t.id}`}
                      className="text-xs px-3 py-1.5 rounded-lg bg-[#0B1F33] text-white hover:bg-[#00848B] transition-colors"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
