import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/db";
import { tenants } from "@/db/schema";
import { eq } from "drizzle-orm";
import { saveTenantFile, validateImageFile, fileExtension } from "@/lib/storage";

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.tenantId)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const allowed = ["super_admin", "tenant_admin"];
  if (!allowed.includes(session.user.role))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

  const validation = validateImageFile(file, 5);
  if (!validation.ok) return NextResponse.json({ error: validation.error }, { status: 422 });

  // Get tenant slug for the folder name
  const [tenant] = await db
    .select({ slug: tenants.slug })
    .from(tenants)
    .where(eq(tenants.id, session.user.tenantId))
    .limit(1);

  if (!tenant) return NextResponse.json({ error: "Tenant not found" }, { status: 404 });

  const ext = fileExtension(file.type);
  const filename = `logo.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const url = await saveTenantFile(tenant.slug, "", filename, buffer);

  // Update the tenant's logoUrl in the database
  await db
    .update(tenants)
    .set({ logoUrl: url, updatedAt: new Date() })
    .where(eq(tenants.id, session.user.tenantId));

  return NextResponse.json({ url });
}
