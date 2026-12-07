import "server-only";
import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, gt, lt } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { User } from "@/db/schema";
import { can, type Permission } from "./permissions";

export const SESSION_COOKIE = "kc_admin";
const SESSION_DAYS = 7;

export const sha256 = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

export type AdminSession = { user: Pick<User, "id" | "name" | "email" | "role">; sessionId: string };

export async function createSession(userId: number) {
  const db = await getDb();
  const token = crypto.randomBytes(32).toString("base64url");
  const h = await headers();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 864e5);
  await db.insert(schema.sessions).values({
    id: sha256(token), userId, expiresAt,
    userAgent: (h.get("user-agent") || "").slice(0, 250),
    ip: (h.get("x-forwarded-for") || "").split(",")[0].trim() || null,
  });
  await db.update(schema.users).set({ lastLoginAt: new Date() }).where(eq(schema.users.id, userId));
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: "/", expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db.delete(schema.sessions).where(eq(schema.sessions.id, sha256(token)));
  }
  jar.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<AdminSession | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const id = sha256(token);
  const rows = await db.select({
    sessionId: schema.sessions.id, lastSeenAt: schema.sessions.lastSeenAt,
    id: schema.users.id, name: schema.users.name, email: schema.users.email, role: schema.users.role, active: schema.users.active,
  }).from(schema.sessions)
    .innerJoin(schema.users, eq(schema.users.id, schema.sessions.userId))
    .where(and(eq(schema.sessions.id, id), gt(schema.sessions.expiresAt, new Date())))
    .limit(1);
  const r = rows[0];
  if (!r || !r.active) return null;
  if (Date.now() - r.lastSeenAt.getTime() > 5 * 60_000) {
    await db.update(schema.sessions).set({ lastSeenAt: new Date() }).where(eq(schema.sessions.id, id));
    await db.delete(schema.sessions).where(lt(schema.sessions.expiresAt, new Date()));
  }
  return { sessionId: r.sessionId, user: { id: r.id, name: r.name, email: r.email, role: r.role } };
}

/** For admin pages: redirect to login when signed out, to the dashboard when not allowed. */
export async function requirePage(perm: Permission = "dashboard"): Promise<AdminSession> {
  const s = await getSession();
  if (!s) redirect("/admin/login");
  if (!can(s.user.role, perm)) redirect("/admin?denied=1");
  return s;
}

/* ---- Login throttling (per email + IP, in memory) ---- */
const attempts = new Map<string, { count: number; until: number }>();
export function loginBlocked(key: string): boolean {
  const a = attempts.get(key);
  return !!a && a.count >= 5 && a.until > Date.now();
}
export function recordLoginFailure(key: string) {
  const a = attempts.get(key);
  const fresh = !a || a.until < Date.now();
  attempts.set(key, { count: fresh ? 1 : a!.count + 1, until: Date.now() + 15 * 60_000 });
}
export function clearLoginFailures(key: string) { attempts.delete(key); }
