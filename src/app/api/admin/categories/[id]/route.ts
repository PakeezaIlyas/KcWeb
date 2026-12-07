import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { body, HttpError, idParam, ok, requireApi, route } from "@/lib/api";
import { categorySchema } from "../schema";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = route<Ctx>(async (req, ctx) => {
  await requireApi(req, "marketing.edit");
  const data = await body(req, categorySchema.partial());
  const db = await getDb();
  const res = await db.update(schema.categories).set(data).where(eq(schema.categories.id, await idParam(ctx))).returning({ id: schema.categories.id });
  if (!res.length) throw new HttpError(404, "Category not found");
  return ok();
});

export const DELETE = route<Ctx>(async (req, ctx) => {
  await requireApi(req, "marketing.edit");
  const db = await getDb();
  await db.delete(schema.categories).where(eq(schema.categories.id, await idParam(ctx)));
  return ok();
});
