import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { serviceTypes, tenants } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const tenantSlug = searchParams.get("tenantSlug");
  const tenantId = searchParams.get("tenantId");

  if (tenantSlug) {
    const [tenant] = await db
      .select({ id: tenants.id })
      .from(tenants)
      .where(eq(tenants.slug, tenantSlug))
      .limit(1);
    if (!tenant) return NextResponse.json([], { status: 200 });

    const rows = await db
      .select()
      .from(serviceTypes)
      .where(eq(serviceTypes.tenantId, tenant.id));
    return NextResponse.json(rows);
  }

  if (tenantId) {
    const rows = await db
      .select()
      .from(serviceTypes)
      .where(eq(serviceTypes.tenantId, tenantId));
    return NextResponse.json(rows);
  }

  // Authenticated: return for caller's tenant
  const session = await auth();
  if (!session?.user?.tenantId)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await db
    .select()
    .from(serviceTypes)
    .where(eq(serviceTypes.tenantId, session.user.tenantId));
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  const allowed = ["super_admin", "platform_manager", "tenant_admin"];
  if (!session?.user?.role || !allowed.includes(session.user.role))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const { name, description, durationMinutes, priceRands, tenantId: bodyTenantId } = body;

  if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });

  const resolvedTenantId = bodyTenantId ?? session.user.tenantId;
  if (!resolvedTenantId)
    return NextResponse.json({ error: "No tenant" }, { status: 400 });

  const [row] = await db
    .insert(serviceTypes)
    .values({
      tenantId: resolvedTenantId,
      name,
      description: description || null,
      durationMinutes: durationMinutes ?? 60,
      priceRands: priceRands ?? null,
      isActive: true,
    })
    .returning();

  return NextResponse.json(row, { status: 201 });
}
