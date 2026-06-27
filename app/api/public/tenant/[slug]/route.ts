import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { tenants, serviceTypes } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const [tenant] = await db
    .select({
      id: tenants.id,
      name: tenants.name,
      slug: tenants.slug,
      businessType: tenants.businessType,
      businessEmail: tenants.businessEmail,
      businessPhone: tenants.businessPhone,
      businessAddress: tenants.businessAddress,
      websiteUrl: tenants.websiteUrl,
      logoUrl: tenants.logoUrl,
      primaryColor: tenants.primaryColor,
      accentColor: tenants.accentColor,
      status: tenants.status,
    })
    .from(tenants)
    .where(eq(tenants.slug, slug))
    .limit(1);

  if (!tenant) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (tenant.status === "suspended")
    return NextResponse.json({ error: "This business is currently suspended" }, { status: 403 });

  const services = await db
    .select({
      id: serviceTypes.id,
      name: serviceTypes.name,
      description: serviceTypes.description,
      durationMinutes: serviceTypes.durationMinutes,
      priceRands: serviceTypes.priceRands,
    })
    .from(serviceTypes)
    .where(and(eq(serviceTypes.tenantId, tenant.id), eq(serviceTypes.isActive, true)));

  return NextResponse.json({ ...tenant, services });
}
