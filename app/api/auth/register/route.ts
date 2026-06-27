import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/db";
import { tenants, users } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const { tenantSlug, email, password, firstName, lastName, phone } = await req.json();

    if (!tenantSlug || !email || !password)
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });

    if (password.length < 8)
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });

    const [tenant] = await db
      .select({ id: tenants.id, status: tenants.status })
      .from(tenants)
      .where(eq(tenants.slug, tenantSlug))
      .limit(1);

    if (!tenant)
      return NextResponse.json({ error: "Business not found" }, { status: 404 });

    if (tenant.status === "suspended")
      return NextResponse.json({ error: "This business is currently suspended" }, { status: 403 });

    const username = email.split("@")[0].toLowerCase().replace(/[^a-z0-9]/g, "") + "_" + Date.now().toString(36);
    const passwordHash = await bcrypt.hash(password, 12);

    const [user] = await db
      .insert(users)
      .values({
        tenantId: tenant.id,
        username,
        email,
        passwordHash,
        role: "customer",
        firstName: firstName || null,
        lastName: lastName || null,
        phone: phone || null,
        isActive: true,
        emailVerified: false,
      })
      .returning({ id: users.id, email: users.email, role: users.role });

    return NextResponse.json(user, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "";
    if (message.includes("unique"))
      return NextResponse.json({ error: "An account with that email already exists" }, { status: 409 });
    return NextResponse.json({ error: "Registration failed. Please try again." }, { status: 500 });
  }
}
