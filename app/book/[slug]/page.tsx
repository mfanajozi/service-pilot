import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/db";
import { tenants, serviceTypes } from "@/db/schema";
import { eq, and } from "drizzle-orm";

const businessTypeLabel: Record<string, string> = {
  plumbing: "Plumbing", electrical: "Electrical", hvac: "HVAC / Aircon",
  pest_control: "Pest Control", cleaning: "Cleaning", landscaping: "Landscaping",
  security: "Security", general_maintenance: "General Maintenance", other: "Services",
};

export default async function BookingLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [tenant] = await db
    .select({
      id: tenants.id, name: tenants.name, slug: tenants.slug,
      businessType: tenants.businessType, businessEmail: tenants.businessEmail,
      businessPhone: tenants.businessPhone, businessAddress: tenants.businessAddress,
      websiteUrl: tenants.websiteUrl, logoUrl: tenants.logoUrl,
      primaryColor: tenants.primaryColor, accentColor: tenants.accentColor,
      status: tenants.status,
    })
    .from(tenants)
    .where(eq(tenants.slug, slug))
    .limit(1);

  if (!tenant) notFound();
  if (tenant.status === "suspended") {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="text-center space-y-3 max-w-sm">
          <p className="text-4xl">🚫</p>
          <h1 className="text-xl font-bold text-[#0B1F33]">{tenant.name}</h1>
          <p className="text-sm text-[#94A3B8]">This business is currently unavailable. Please contact them directly.</p>
        </div>
      </div>
    );
  }

  const services = await db
    .select({
      id: serviceTypes.id, name: serviceTypes.name, description: serviceTypes.description,
      durationMinutes: serviceTypes.durationMinutes, priceRands: serviceTypes.priceRands,
    })
    .from(serviceTypes)
    .where(and(eq(serviceTypes.tenantId, tenant.id), eq(serviceTypes.isActive, true)));

  const primary = tenant.primaryColor ?? "#0B1F33";
  const accent = tenant.accentColor ?? "#F59E0B";
  const categoryLabel = businessTypeLabel[tenant.businessType ?? "other"] ?? "Services";

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="px-6 py-4 flex items-center justify-between shadow-sm" style={{ backgroundColor: primary }}>
        <div className="flex items-center gap-3">
          {tenant.logoUrl ? (
            /* eslint-disable @next/next/no-img-element */
            <img src={tenant.logoUrl} alt={tenant.name} className="h-10 w-auto object-contain" />
          ) : (
            <span className="text-white font-bold text-lg" style={{ fontFamily: "var(--font-space-grotesk)" }}>
              {tenant.name}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <Link
            href={`/book/${slug}/login`}
            className="text-white/70 hover:text-white text-sm transition-colors"
          >
            Sign in
          </Link>
          <Link
            href={`/book/${slug}/register`}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: accent }}
          >
            Register
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section
        className="px-6 py-16 text-center text-white"
        style={{ background: `linear-gradient(135deg, ${primary} 0%, ${accent} 100%)` }}
      >
        <h1
          className="text-3xl sm:text-4xl font-bold mb-3"
          style={{ fontFamily: "var(--font-space-grotesk)" }}
        >
          {tenant.name}
        </h1>
        <p className="text-white/80 text-lg mb-8">{categoryLabel} · Professional services you can count on</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href={`/book/${slug}/new`}
            className="px-6 py-3 rounded-xl font-semibold text-sm transition-opacity hover:opacity-90"
            style={{ backgroundColor: accent, color: "#fff" }}
          >
            Book a Service
          </Link>
          <Link
            href={`/book/${slug}/my-bookings`}
            className="px-6 py-3 rounded-xl font-semibold text-sm bg-white/20 text-white hover:bg-white/30 transition-colors"
          >
            My Bookings
          </Link>
        </div>
      </section>

      {/* Services */}
      <section className="max-w-5xl mx-auto w-full px-6 py-12">
        <h2
          className="text-xl font-bold text-[#0B1F33] mb-6"
          style={{ fontFamily: "var(--font-space-grotesk)" }}
        >
          Our Services
        </h2>

        {services.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#94A3B8]/20 p-10 text-center">
            <p className="text-[#94A3B8] text-sm">Services coming soon. Please contact us to enquire.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map((s) => (
              <div key={s.id} className="bg-white rounded-xl border border-[#94A3B8]/20 p-5 space-y-3 hover:shadow-md transition-shadow">
                <h3 className="font-semibold text-[#1E293B]">{s.name}</h3>
                {s.description && <p className="text-sm text-[#94A3B8]">{s.description}</p>}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#94A3B8]">{s.durationMinutes ?? 60} min</span>
                  <span className="font-semibold text-[#1E293B]">
                    {s.priceRands ? `R${s.priceRands.toLocaleString()}` : "On quote"}
                  </span>
                </div>
                <Link
                  href={`/book/${slug}/new?serviceTypeId=${s.id}`}
                  className="block w-full text-center py-2 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90"
                  style={{ backgroundColor: accent }}
                >
                  Book Now
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Contact */}
      {(tenant.businessEmail || tenant.businessPhone || tenant.businessAddress) && (
        <section className="bg-white border-t border-[#94A3B8]/20 py-10">
          <div className="max-w-5xl mx-auto px-6">
            <h2 className="text-lg font-bold text-[#0B1F33] mb-4" style={{ fontFamily: "var(--font-space-grotesk)" }}>
              Contact Us
            </h2>
            <div className="flex flex-col sm:flex-row gap-6 text-sm text-[#1E293B]">
              {tenant.businessEmail && (
                <div className="flex items-center gap-2">
                  <span className="text-[#94A3B8]">✉️</span>
                  <a href={`mailto:${tenant.businessEmail}`} className="hover:text-[#00848B]">{tenant.businessEmail}</a>
                </div>
              )}
              {tenant.businessPhone && (
                <div className="flex items-center gap-2">
                  <span className="text-[#94A3B8]">📞</span>
                  <a href={`tel:${tenant.businessPhone}`} className="hover:text-[#00848B]">{tenant.businessPhone}</a>
                </div>
              )}
              {tenant.businessAddress && (
                <div className="flex items-center gap-2">
                  <span className="text-[#94A3B8]">📍</span>
                  <span>{tenant.businessAddress}</span>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="py-6 text-center text-xs text-[#94A3B8] border-t border-[#94A3B8]/20 mt-auto">
        <p>
          {tenant.name} · Powered by{" "}
          <span className="text-[#00848B] font-medium">Service Pilot</span>
        </p>
      </footer>
    </div>
  );
}
