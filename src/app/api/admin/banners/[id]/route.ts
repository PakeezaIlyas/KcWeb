import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { body, HttpError, idParam, ok, requireApi, route } from "@/lib/api";
import { bannerSchema } from "../schema";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = route<Ctx>(async (req, ctx) => {
  await requireApi(req, "marketing.edit");
  const data = await body(req, bannerSchema.partial());
  const db = await getDb();
  const res = await db.update(schema.banners).set(data).where(eq(schema.banners.id, await idParam(ctx))).returning({ id: schema.banners.id });
  if (!res.length) throw new HttpError(404, "Banner not found");
  return ok();
});

export const DELETE = route<Ctx>(async (req, ctx) => {
  await requireApi(req, "marketing.edit");
  const db = await getDb();
  await db.delete(schema.banners).where(eq(schema.banners.id, await idParam(ctx)));
  return ok();
});
