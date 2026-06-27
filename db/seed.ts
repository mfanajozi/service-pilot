import { config } from "dotenv";
config({ path: ".env.local" });

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";
import bcrypt from "bcryptjs";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

async function seed() {
  console.log("Seeding database...");

  // Create the Service Pilot super-admin tenant
  const [tenant] = await db
    .insert(schema.tenants)
    .values({
      name: "Service Pilot",
      slug: "service-pilot",
      logoUrl: "/media/logo.png",
      primaryColor: "#0B1F33",
      accentColor: "#F59E0B",
      status: "active",
    })
    .onConflictDoNothing()
    .returning();

  const tenantId = tenant?.id;

  if (!tenantId) {
    console.log("Tenant already exists — skipping user seed.");
    return;
  }

  const passwordHash = await bcrypt.hash("Password@123", 12);

  await db
    .insert(schema.users)
    .values({
      tenantId,
      username: "masitlaem",
      email: "masitlaem@gmail.com",
      passwordHash,
      role: "super_admin",
      firstName: "Mzi",
      isActive: true,
      emailVerified: true,
    })
    .onConflictDoNothing();

  console.log("✓ Super-admin user created: masitlaem / masitlaem@gmail.com");
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
