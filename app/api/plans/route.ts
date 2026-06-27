import { NextResponse } from "next/server";
import { db } from "@/db";
import { plans } from "@/db/schema";
import { asc, eq } from "drizzle-orm";

export async function GET() {
  const rows = await db
    .select()
    .from(plans)
    .where(eq(plans.isActive, true))
    .orderBy(asc(plans.displayOrder));
  return NextResponse.json(rows);
}
