import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { bookings, tenants, users, serviceTypes } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { auth } from "@/auth";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const role = session.user.role;

  // Platform admin — can query by tenantId
  if (role === "super_admin" || role === "platform_manager") {
    const tenantId = searchParams.get("tenantId");
    const query = db
      .select({
        id: bookings.id,
        status: bookings.status,
        scheduledAt: bookings.scheduledAt,
        address: bookings.address,
        notes: bookings.notes,
        referenceNumber: bookings.referenceNumber,
        createdAt: bookings.createdAt,
        serviceType: { id: serviceTypes.id, name: serviceTypes.name },
        customer: { id: users.id, email: users.email, firstName: users.firstName, lastName: users.lastName },
      })
      .from(bookings)
      .leftJoin(serviceTypes, eq(bookings.serviceTypeId, serviceTypes.id))
      .leftJoin(users, eq(bookings.customerId, users.id))
      .orderBy(desc(bookings.createdAt));

    const rows = tenantId
      ? await query.where(eq(bookings.tenantId, tenantId))
      : await query;
    return NextResponse.json(rows);
  }

  // Tenant admin — see their tenant's bookings, optionally filtered by customerId
  if (role === "tenant_admin" && session.user.tenantId) {
    const customerId = searchParams.get("customerId");
    const whereClause = customerId
      ? and(eq(bookings.tenantId, session.user.tenantId), eq(bookings.customerId, customerId))
      : eq(bookings.tenantId, session.user.tenantId);

    const rows = await db
      .select({
        id: bookings.id,
        status: bookings.status,
        scheduledAt: bookings.scheduledAt,
        address: bookings.address,
        notes: bookings.notes,
        referenceNumber: bookings.referenceNumber,
        createdAt: bookings.createdAt,
        serviceType: { id: serviceTypes.id, name: serviceTypes.name },
        customer: { id: users.id, email: users.email, firstName: users.firstName, lastName: users.lastName },
      })
      .from(bookings)
      .leftJoin(serviceTypes, eq(bookings.serviceTypeId, serviceTypes.id))
      .leftJoin(users, eq(bookings.customerId, users.id))
      .where(whereClause)
      .orderBy(desc(bookings.createdAt));
    return NextResponse.json(rows);
  }

  // Customer — see only their own bookings
  if (role === "customer") {
    const rows = await db
      .select({
        id: bookings.id,
        status: bookings.status,
        scheduledAt: bookings.scheduledAt,
        address: bookings.address,
        notes: bookings.notes,
        referenceNumber: bookings.referenceNumber,
        createdAt: bookings.createdAt,
        serviceType: { id: serviceTypes.id, name: serviceTypes.name },
      })
      .from(bookings)
      .leftJoin(serviceTypes, eq(bookings.serviceTypeId, serviceTypes.id))
      .where(eq(bookings.customerId, session.user.id))
      .orderBy(desc(bookings.createdAt));
    return NextResponse.json(rows);
  }

  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { tenantSlug, serviceTypeId, scheduledAt, address, latitude, longitude, notes } = body;

  // Customer posting via public portal
  if (session.user.role === "customer") {
    if (!tenantSlug && !session.user.tenantId)
      return NextResponse.json({ error: "No tenant" }, { status: 400 });

    let tenantId = session.user.tenantId!;
    if (tenantSlug) {
      const [t] = await db.select({ id: tenants.id }).from(tenants).where(eq(tenants.slug, tenantSlug)).limit(1);
      if (!t) return NextResponse.json({ error: "Business not found" }, { status: 404 });
      tenantId = t.id;
    }

    const ref = `BK-${Date.now().toString(36).toUpperCase()}`;
    const [row] = await db
      .insert(bookings)
      .values({
        tenantId,
        customerId: session.user.id,
        serviceTypeId: serviceTypeId || null,
        status: "pending",
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
        address: address || null,
        latitude: latitude || null,
        longitude: longitude || null,
        notes: notes || null,
        referenceNumber: ref,
      })
      .returning();
    return NextResponse.json(row, { status: 201 });
  }

  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}
