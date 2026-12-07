import { z } from "zod";
import { eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { body, ok, requireApi, route } from "@/lib/api";
import { categorySchema } from "./schema";

export const POST = route(async (req: Request) => {
  await requireApi(req, "marketing.edit");
  const data = await body(req, categorySchema);
  const db = await getDb();
  const [{ max }] = await db.select({ max: sql<number>`coalesce(max(${schema.categories.sortOrder}), -1)::int` }).from(schema.categories);
  const [c] = await db.insert(schema.categories).values({ ...data, sortOrder: max + 1 }).returning();
  return ok({ id: c.id });
});

export const PUT = route(async (req: Request) => {
  await requireApi(req, "marketing.edit");
  const { order } = await body(req, z.object({ order: z.array(z.number().int().positive()).max(200) }));
  const db = await getDb();
  await db.transaction(async tx => {
    for (const [i, id] of order.entries()) await tx.update(schema.categories).set({ sortOrder: i }).where(eq(schema.categories.id, id));
  });
  return ok();
});
