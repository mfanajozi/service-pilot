/**
 * Storage abstraction for uploaded media.
 *
 * Currently writes to public/uploads/ on the local filesystem.
 * This works for development and self-hosted VPS deployments where the
 * filesystem is persistent. Files are served at:
 *   https://[domain]/uploads/tenants/[slug]/logo.png
 *   https://[domain]/uploads/users/[userId]/avatar.jpg
 *
 * ⚠️  Vercel note: Vercel's filesystem is read-only at runtime (the /tmp
 * directory is writable but ephemeral). To use this on Vercel production,
 * swap the implementation below to use @vercel/blob:
 *   npm i @vercel/blob
 *   import { put } from '@vercel/blob'
 *   const blob = await put(path, buffer, { access: 'public' })
 *   return blob.url
 *
 * The function signature stays the same, making the swap a 5-line change.
 */

import { mkdir, writeFile } from "fs/promises";
import path from "path";

const UPLOADS_ROOT = path.join(process.cwd(), "public", "uploads");

export async function saveTenantFile(
  tenantSlug: string,
  subfolder: string,
  filename: string,
  buffer: Buffer
): Promise<string> {
  const dir = path.join(UPLOADS_ROOT, "tenants", tenantSlug, subfolder);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), buffer);
  return `/uploads/tenants/${tenantSlug}/${subfolder}/${filename}`.replace(/\/+/g, "/");
}

export async function saveUserFile(
  userId: string,
  filename: string,
  buffer: Buffer
): Promise<string> {
  const dir = path.join(UPLOADS_ROOT, "users", userId);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), buffer);
  return `/uploads/users/${userId}/${filename}`;
}

export function validateImageFile(
  file: File,
  maxMb = 5
): { ok: true } | { ok: false; error: string } {
  // Some browsers report image/jpg instead of image/jpeg
  const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
  if (!allowed.includes(file.type))
    return { ok: false, error: "Only JPG, PNG, or WEBP images are allowed." };
  if (file.size > maxMb * 1024 * 1024)
    return { ok: false, error: `File must be under ${maxMb} MB.` };
  return { ok: true };
}

export function fileExtension(mimeType: string): string {
  const map: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };
  return map[mimeType] ?? "jpg";
}
