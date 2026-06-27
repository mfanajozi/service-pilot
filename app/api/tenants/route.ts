import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/db";
import { tenants, users, subscriptions } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import type { BusinessType, BillingCycle } from "@/db/schema";

const isPlatformUser = (role?: string) =>
  role === "super_admin" || role === "platform_manager";

export async function GET() {
  const session = await auth();
  if (!isPlatformUser(session?.user?.role))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const rows = await db
    .select({
      id: tenants.id,
      name: tenants.name,
      slug: tenants.slug,
      businessType: tenants.businessType,
      businessEmail: tenants.businessEmail,
      businessPhone: tenants.businessPhone,
      status: tenants.status,
      onboardingDone: tenants.onboardingDone,
      createdAt: tenants.createdAt,
    })
    .from(tenants)
    .orderBy(tenants.createdAt);

  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!isPlatformUser(session?.user?.role))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const {
      name, businessType, businessEmail, businessPhone, businessAddress,
      adminFirstName, adminLastName, adminEmail, adminUsername, adminPassword,
      planId, billingCycle,
    } = body;

    if (!name || !adminEmail || !adminUsername || !adminPassword)
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const existing = await db.select({ id: tenants.id }).from(tenants).where(eq(tenants.slug, slug)).limit(1);
    const finalSlug = existing.length > 0 ? `${slug}-${Date.now()}` : slug;

    // Create tenant
    const [tenant] = await db
      .insert(tenants)
      .values({
        name, slug: finalSlug,
        businessType: (businessType as BusinessType) ?? "other",
        businessEmail: businessEmail || null,
        businessPhone: businessPhone || null,
        businessAddress: businessAddress || null,
        status: "trial",
        onboardingDone: false,
      })
      .returning();

    // Create admin user
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    const [adminUser] = await db
      .insert(users)
      .values({
        tenantId: tenant.id,
        username: adminUsername,
        email: adminEmail,
        passwordHash,
        role: "tenant_admin",
        firstName: adminFirstName || null,
        lastName: adminLastName || null,
        isActive: true,
        emailVerified: false,
      })
      .returning({ id: users.id, email: users.email, username: users.username });

    // Create subscription if a plan was selected
    let subscription = null;
    if (planId) {
      const cycle = (billingCycle as BillingCycle) ?? "monthly";
      const now = new Date();
      const periodEnd = cycle === "annual"
        ? new Date(now.getFullYear() + 1, now.getMonth(), now.getDate())
        : new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());

      const [sub] = await db
        .insert(subscriptions)
        .values({
          tenantId: tenant.id,
          planId,
          billingCycle: cycle,
          status: "trial",
          currentPeriodStart: now,
          currentPeriodEnd: periodEnd,
          trialEndsAt: new Date(now.getTime() + 14 * 86400000),
        })
        .returning();
      subscription = sub;
    }

    return NextResponse.json({ tenant, adminUser, subscription }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    if (message.includes("unique"))
      return NextResponse.json({ error: "Email or username already exists" }, { status: 409 });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
