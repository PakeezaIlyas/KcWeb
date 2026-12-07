import "server-only";
import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { getSession, type AdminSession } from "./auth";
import { can, type Permission } from "./permissions";

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export const ok = (data: unknown = { ok: true }, init?: ResponseInit) => NextResponse.json(data, init);
export const fail = (status: number, error: string) => NextResponse.json({ error }, { status });

/** Rejects cross-site writes: browsers always send Origin on POST/PATCH/DELETE. */
export function checkOrigin(req: Request) {
  if (req.method === "GET" || req.method === "HEAD") return;
  const origin = req.headers.get("origin");
  if (!origin) return; // non-browser clients (curl, webhooks) carry no cookies by default
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (new URL(origin).host !== host) throw new HttpError(403, "Cross-site request blocked");
}

export async function requireApi(req: Request, perm: Permission): Promise<AdminSession> {
  checkOrigin(req);
  const s = await getSession();
  if (!s) throw new HttpError(401, "Please sign in again");
  if (!can(s.user.role, perm)) throw new HttpError(403, "Your role does not allow this action");
  return s;
}

export async function body<T>(req: Request, schema: ZodType<T>): Promise<T> {
  let json: unknown;
  try { json = await req.json(); } catch { throw new HttpError(400, "Invalid JSON"); }
  return schema.parse(json);
}

type Handler<C> = (req: Request, ctx: C) => Promise<Response>;
export function route<C = unknown>(fn: Handler<C>): Handler<C> {
  return async (req, ctx) => {
    try {
      return await fn(req, ctx);
    } catch (e) {
      if (e instanceof HttpError) return fail(e.status, e.message);
      if (e instanceof ZodError) {
        const first = e.issues[0];
        return fail(400, first ? `${first.path.join(".") || "input"}: ${first.message}` : "Invalid input");
      }
      const pgCode = (e as { code?: string; cause?: { code?: string } })?.code ?? (e as { cause?: { code?: string } })?.cause?.code;
      if (pgCode === "23505") {
        return fail(409, "That value is already in use");
      }
      console.error(e);
      return fail(500, "Something went wrong");
    }
  };
}

export const idParam = async (ctx: { params: Promise<{ id: string }> }) => {
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, "Invalid id");
  return id;
};

/* ---- Simple per-IP rate limiting for public endpoints (in memory, per server process) ---- */
const hits = new Map<string, number[]>();
export function clientIp(req: Request) {
  return (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
}
export function rateLimit(req: Request, bucket: string, max: number, windowMs: number) {
  const key = `${bucket}:${clientIp(req)}`;
  const now = Date.now();
  const list = (hits.get(key) || []).filter(t => now - t < windowMs);
  if (list.length >= max) throw new HttpError(429, "Too many requests. Please wait a moment and try again.");
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some(t => now - t < windowMs)) hits.delete(k);
}

export function baseUrl(req: Request) {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  const u = new URL(req.url);
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || u.host;
  const proto = req.headers.get("x-forwarded-proto") || u.protocol.replace(":", "");
  return `${proto}://${host}`;
}
