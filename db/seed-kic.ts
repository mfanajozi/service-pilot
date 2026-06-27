/**
 * Seeds the KIC platform manager user.
 * Run once: npm run db:seed-kic
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { users } from "./schema";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

async function main() {
  const passwordHash = await bcrypt.hash("Password@123", 12);

  await db
    .insert(users)
    .values({
      tenantId: null,
      username: "kic_manager",
      email: "designer@k-i-c.co.za",
      passwordHash,
      role: "platform_manager",
      firstName: "KIC",
      lastName: "Manager",
      isActive: true,
    })
    .onConflictDoUpdate({
      target: users.email,
      set: { role: "platform_manager", updatedAt: new Date() },
    });

  console.log("✅ KIC platform manager user created — designer@k-i-c.co.za / Password@123");
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
