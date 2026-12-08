import "server-only";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { HttpError } from "./api";

export const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");
const MAX_BYTES = 10 * 1024 * 1024;
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif", "image/gif": "gif" };

const cloudinaryReady = () =>
  !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

/** Stores one image and returns its public URL. Uses Cloudinary when configured, else ./data/uploads served at /uploads. */
export async function storeImage(file: File, folder = "karan-collection"): Promise<string> {
  const ext = TYPES[file.type];
  if (!ext) throw new HttpError(400, `${file.name}: only JPG, PNG, WebP, AVIF or GIF images`);
  if (file.size > MAX_BYTES) throw new HttpError(400, `${file.name}: images must be under 10 MB`);
  const bytes = Buffer.from(await file.arrayBuffer());

  if (cloudinaryReady()) {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const toSign = `folder=${folder}&timestamp=${timestamp}${process.env.CLOUDINARY_API_SECRET}`;
    const signature = crypto.createHash("sha1").update(toSign).digest("hex");
    const form = new FormData();
    form.append("file", new Blob([bytes], { type: file.type }), file.name);
    form.append("api_key", process.env.CLOUDINARY_API_KEY!);
    form.append("timestamp", timestamp);
    form.append("folder", folder);
    form.append("signature", signature);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`, { method: "POST", body: form });
    const json = await res.json() as { secure_url?: string; error?: { message: string } };
    if (!res.ok || !json.secure_url) throw new HttpError(502, `Cloudinary: ${json.error?.message || "upload failed"}`);
    return json.secure_url.replace("/upload/", "/upload/f_auto,q_auto/");
  }

  if (process.env.VERCEL) {
    // Serverless hosts have no lasting disk: uploads would vanish, so require Cloudinary there.
    throw new HttpError(503, "Image uploads need Cloudinary on this host: add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in the Vercel project settings.");
  }
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${Date.now().toString(36)}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
  await fs.writeFile(path.join(UPLOAD_DIR, name), bytes);
  return `/uploads/${name}`;
}
