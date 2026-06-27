import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { tenants, subscriptions, plans, users } from "@/db/schema";
import { eq, ne, and } from "drizzle-orm";
import { auth } from "@/auth";

const isPlatformUser = (role?: string) =>
  role === "super_admin" || role === "platform_manager";

function toSlug(name: string) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!isPlatformUser(session?.user?.role))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;

  const [row] = await db
    .select({
      id: tenants.id,
      name: tenants.name,
      slug: tenants.slug,
      businessType: tenants.businessType,
      businessPhone: tenants.businessPhone,
      businessEmail: tenants.businessEmail,
      businessAddress: tenants.businessAddress,
      websiteUrl: tenants.websiteUrl,
      cipcNumber: tenants.cipcNumber,
      vatNumber: tenants.vatNumber,
      logoUrl: tenants.logoUrl,
      primaryColor: tenants.primaryColor,
      accentColor: tenants.accentColor,
      domain: tenants.domain,
      status: tenants.status,
      onboardingDone: tenants.onboardingDone,
      createdAt: tenants.createdAt,
      updatedAt: tenants.updatedAt,
    })
    .from(tenants)
    .where(eq(tenants.id, id))
    .limit(1);

  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const [sub] = await db
    .select({ id: subscriptions.id, status: subscriptions.status, planId: subscriptions.planId, planName: plans.name })
    .from(subscriptions)
    .leftJoin(plans, eq(subscriptions.planId, plans.id))
    .where(eq(subscriptions.tenantId, id))
    .limit(1);

  return NextResponse.json({ ...row, subscription: sub ?? null });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!isPlatformUser(session?.user?.role))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const body = await req.json();

  const update: Record<string, unknown> = { updatedAt: new Date() };

  const editable = [
    "name", "businessType", "businessEmail", "businessPhone", "businessAddress",
    "websiteUrl", "cipcNumber", "vatNumber", "logoUrl",
    "primaryColor", "accentColor", "domain", "status", "onboardingDone",
  ] as const;

  for (const key of editable) {
    if (key in body) update[key] = body[key] ?? null;
  }

  // Handle slug separately — must be unique
  if ("slug" in body && body.slug) {
    const newSlug = toSlug(String(body.slug));
    if (!newSlug) return NextResponse.json({ error: "Invalid slug" }, { status: 400 });

    const conflict = await db
      .select({ id: tenants.id })
      .from(tenants)
      .where(and(eq(tenants.slug, newSlug), ne(tenants.id, id)))
      .limit(1);

    if (conflict.length > 0)
      return NextResponse.json({ error: "That booking URL is already taken by another business" }, { status: 409 });

    update["slug"] = newSlug;
  }

  const [updated] = await db
    .update(tenants)
    .set(update)
    .where(eq(tenants.id, id))
    .returning();

  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (session?.user?.role !== "super_admin")
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  await db.delete(users).where(eq(users.tenantId, id));
  await db.delete(tenants).where(eq(tenants.id, id));
  return NextResponse.json({ ok: true });
}
