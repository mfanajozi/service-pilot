import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { plans } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (session?.user?.role !== "super_admin")
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const body = await req.json();

  const allowed = [
    "name",
    "tagline",
    "description",
    "monthlyPriceCents",
    "annualPriceCents",
    "maxUsers",
    "maxAdmins",
    "maxTechnicians",
    "storageLimitGb",
    "maxQuotesPerMonth",
    "isRecommended",
    "isActive",
    "features",
  ] as const;

  const update: Record<string, unknown> = { updatedAt: new Date() };
  for (const key of allowed) {
    if (key in body) update[key] = body[key];
  }

  const [updated] = await db
    .update(plans)
    .set(update)
    .where(eq(plans.id, id))
    .returning();

  if (!updated) return NextResponse.json({ error: "Plan not found" }, { status: 404 });
  return NextResponse.json(updated);
}
