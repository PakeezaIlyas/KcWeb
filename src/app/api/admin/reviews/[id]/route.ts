import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { body, idParam, ok, requireApi, route } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = route<Ctx>(async (req, ctx) => {
  await requireApi(req, "marketing.edit");
  const { status } = await body(req, z.object({ status: z.enum(["pending", "approved", "hidden"]) }));
  const db = await getDb();
  await db.update(schema.reviews).set({ status }).where(eq(schema.reviews.id, await idParam(ctx)));
  return ok();
});

export const DELETE = route<Ctx>(async (req, ctx) => {
  await requireApi(req, "marketing.edit");
  const db = await getDb();
  await db.delete(schema.reviews).where(eq(schema.reviews.id, await idParam(ctx)));
  return ok();
});
