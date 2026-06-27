import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { tenants } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user?.tenantId)
    return NextResponse.json({ error: "No tenant" }, { status: 404 });

  const [tenant] = await db
    .select()
    .from(tenants)
    .where(eq(tenants.id, session.user.tenantId))
    .limit(1);

  if (!tenant) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(tenant);
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.tenantId)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Only tenant_admin (or super_admin acting on behalf) can update
  const allowed = ["super_admin", "tenant_admin"];
  if (!allowed.includes(session.user.role))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();

  const editable = [
    "name", "businessEmail", "businessPhone", "businessAddress",
    "websiteUrl", "cipcNumber", "vatNumber",
    "primaryColor", "accentColor", "logoUrl",
  ] as const;

  const update: Record<string, unknown> = { updatedAt: new Date() };
  for (const key of editable) {
    if (key in body) update[key] = body[key] ?? null;
  }

  const [updated] = await db
    .update(tenants)
    .set(update)
    .where(eq(tenants.id, session.user.tenantId))
    .returning();

  return NextResponse.json(updated);
}
