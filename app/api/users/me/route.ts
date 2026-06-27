import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [user] = await db
    .select({
      id: users.id,
      username: users.username,
      email: users.email,
      role: users.role,
      firstName: users.firstName,
      lastName: users.lastName,
      phone: users.phone,
      bio: users.bio,
      avatarUrl: users.avatarUrl,
      tenantId: users.tenantId,
    })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(user);
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  const editable = ["firstName", "lastName", "phone", "bio", "avatarUrl"] as const;
  const update: Record<string, unknown> = { updatedAt: new Date() };
  for (const key of editable) {
    if (key in body) update[key] = body[key] ?? null;
  }

  const [updated] = await db
    .update(users)
    .set(update)
    .where(eq(users.id, session.user.id))
    .returning({
      id: users.id,
      username: users.username,
      email: users.email,
      role: users.role,
      firstName: users.firstName,
      lastName: users.lastName,
      phone: users.phone,
      bio: users.bio,
      avatarUrl: users.avatarUrl,
    });

  return NextResponse.json(updated);
}
