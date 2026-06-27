import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { serviceTypes } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const allowed = ["super_admin", "platform_manager", "tenant_admin"];
  if (!session?.user?.role || !allowed.includes(session.user.role))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const body = await req.json();
  const editable = ["name", "description", "durationMinutes", "priceRands", "isActive"] as const;
  const update: Record<string, unknown> = {};
  for (const key of editable) {
    if (key in body) update[key] = body[key] ?? null;
  }

  const [updated] = await db
    .update(serviceTypes)
    .set(update)
    .where(eq(serviceTypes.id, id))
    .returning();

  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const allowed = ["super_admin", "platform_manager", "tenant_admin"];
  if (!session?.user?.role || !allowed.includes(session.user.role))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  await db.delete(serviceTypes).where(eq(serviceTypes.id, id));
  return NextResponse.json({ ok: true });
}
