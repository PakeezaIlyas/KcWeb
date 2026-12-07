import { z } from "zod";
import { desc, eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { body, ok, requireApi, route } from "@/lib/api";

export const GET = route(async (req: Request) => {
  await requireApi(req, "dashboard");
  const db = await getDb();
  const items = await db.select().from(schema.notifications).orderBy(desc(schema.notifications.createdAt)).limit(15);
  const [{ unread }] = await db.select({ unread: sql<number>`count(*)::int` }).from(schema.notifications).where(eq(schema.notifications.read, false));
  return ok({ unread, items });
});

export const POST = route(async (req: Request) => {
  await requireApi(req, "dashboard");
  const data = await body(req, z.union([z.object({ all: z.literal(true) }), z.object({ id: z.number().int().positive() })]));
  const db = await getDb();
  if ("all" in data) await db.update(schema.notifications).set({ read: true }).where(eq(schema.notifications.read, false));
  else await db.update(schema.notifications).set({ read: true }).where(eq(schema.notifications.id, data.id));
  return ok();
});
