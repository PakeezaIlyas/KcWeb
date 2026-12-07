import { z } from "zod";
import { and, eq, ne, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { ROLES } from "@/db/schema";
import { body, HttpError, idParam, ok, requireApi, route } from "@/lib/api";
import type { DB } from "@/db";

type Ctx = { params: Promise<{ id: string }> };

async function assertAnotherOwner(db: DB, id: number) {
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.users)
    .where(and(eq(schema.users.role, "owner"), eq(schema.users.active, true), ne(schema.users.id, id)));
  if (!n) throw new HttpError(400, "The store needs at least one active owner");
}

export const PATCH = route<Ctx>(async (req, ctx) => {
  const s = await requireApi(req, "staff.manage");
  const id = await idParam(ctx);
  const d = await body(req, z.object({ role: z.enum(ROLES).optional(), active: z.boolean().optional() }));
  const db = await getDb();
  const u = await db.query.users.findFirst({ where: eq(schema.users.id, id) });
  if (!u) throw new HttpError(404, "User not found");
  if (u.role === "owner" && ((d.role && d.role !== "owner") || d.active === false)) await assertAnotherOwner(db, id);
  if (id === s.user.id && d.active === false) throw new HttpError(400, "You cannot disable your own account");
  await db.update(schema.users).set(d).where(eq(schema.users.id, id));
  if (d.active === false || d.role) await db.delete(schema.sessions).where(eq(schema.sessions.userId, id)); // sign them out
  return ok();
});

export const DELETE = route<Ctx>(async (req, ctx) => {
  const s = await requireApi(req, "staff.manage");
  const id = await idParam(ctx);
  if (id === s.user.id) throw new HttpError(400, "You cannot delete your own account");
  const db = await getDb();
  const u = await db.query.users.findFirst({ where: eq(schema.users.id, id) });
  if (!u) throw new HttpError(404, "User not found");
  if (u.role === "owner") await assertAnotherOwner(db, id);
  await db.delete(schema.users).where(eq(schema.users.id, id));
  return ok();
});
