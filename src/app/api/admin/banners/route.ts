import { z } from "zod";
import { eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { body, ok, requireApi, route } from "@/lib/api";
import { bannerSchema } from "./schema";

export const POST = route(async (req: Request) => {
  await requireApi(req, "marketing.edit");
  const data = await body(req, bannerSchema);
  const db = await getDb();
  const [{ max }] = await db.select({ max: sql<number>`coalesce(max(${schema.banners.sortOrder}), -1)::int` }).from(schema.banners).where(eq(schema.banners.placement, data.placement));
  const [b] = await db.insert(schema.banners).values({ ...data, sortOrder: max + 1 }).returning();
  return ok({ id: b.id });
});

/** Reorder: { order: [id, id, ...] } */
export const PUT = route(async (req: Request) => {
  await requireApi(req, "marketing.edit");
  const { order } = await body(req, z.object({ order: z.array(z.number().int().positive()).max(200) }));
  const db = await getDb();
  await db.transaction(async tx => {
    for (const [i, id] of order.entries()) await tx.update(schema.banners).set({ sortOrder: i }).where(eq(schema.banners.id, id));
  });
  return ok();
});
