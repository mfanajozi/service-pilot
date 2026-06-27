import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { saveUserFile, validateImageFile, fileExtension } from "@/lib/storage";

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

  const validation = validateImageFile(file, 3);
  if (!validation.ok) return NextResponse.json({ error: validation.error }, { status: 422 });

  const ext = fileExtension(file.type);
  const filename = `avatar.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const url = await saveUserFile(session.user.id, filename, buffer);

  // Persist to DB
  await db
    .update(users)
    .set({ avatarUrl: url, updatedAt: new Date() })
    .where(eq(users.id, session.user.id));

  return NextResponse.json({ url });
}
