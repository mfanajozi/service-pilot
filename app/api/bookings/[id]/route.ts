import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { bookings, serviceTypes, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const [row] = await db
    .select({
      id: bookings.id,
      tenantId: bookings.tenantId,
      status: bookings.status,
      scheduledAt: bookings.scheduledAt,
      address: bookings.address,
      latitude: bookings.latitude,
      longitude: bookings.longitude,
      notes: bookings.notes,
      referenceNumber: bookings.referenceNumber,
      createdAt: bookings.createdAt,
      serviceType: { id: serviceTypes.id, name: serviceTypes.name },
      customer: { id: users.id, email: users.email, firstName: users.firstName, lastName: users.lastName, phone: users.phone },
    })
    .from(bookings)
    .leftJoin(serviceTypes, eq(bookings.serviceTypeId, serviceTypes.id))
    .leftJoin(users, eq(bookings.customerId, users.id))
    .where(eq(bookings.id, id))
    .limit(1);

  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const role = session.user.role;
  if (role === "customer" && row.customer?.id !== session.user.id)
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (role === "tenant_admin" && row.tenantId !== session.user.tenantId)
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  return NextResponse.json(row);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const role = session.user.role;
  const allowed = ["super_admin", "platform_manager", "tenant_admin"];
  if (!allowed.includes(role))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const body = await req.json();
  const editable = ["status", "scheduledAt", "address", "notes"] as const;
  const update: Record<string, unknown> = { updatedAt: new Date() };
  for (const key of editable) {
    if (key in body) update[key] = body[key] ?? null;
  }

  const [updated] = await db
    .update(bookings)
    .set(update)
    .where(eq(bookings.id, id))
    .returning();

  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(updated);
}
