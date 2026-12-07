import fs from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR } from "@/lib/upload";

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif", gif: "image/gif" };

/** Serves images uploaded without Cloudinary (stored in ./data/uploads). */
export async function GET(_req: Request, ctx: { params: Promise<{ file: string[] }> }) {
  const name = (await ctx.params).file.join("/");
  if (!/^[a-z0-9-]+\.(jpg|png|webp|avif|gif)$/i.test(name)) return new Response("Not found", { status: 404 });
  try {
    const data = await fs.readFile(path.join(UPLOAD_DIR, name));
    return new Response(new Uint8Array(data), { headers: { "Content-Type": TYPES[name.split(".").pop()!.toLowerCase()], "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
