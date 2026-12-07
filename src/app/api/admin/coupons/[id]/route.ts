import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { body, HttpError, idParam, ok, requireApi, route } from "@/lib/api";
import { couponSchema } from "../schema";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = route<Ctx>(async (req, ctx) => {
  await requireApi(req, "marketing.edit");
  const id = await idParam(ctx);
  const data = await body(req, couponSchema);
  const db = await getDb();
  const res = await db.update(schema.coupons).set(data).where(eq(schema.coupons.id, id)).returning({ id: schema.coupons.id });
  if (!res.length) throw new HttpError(404, "Coupon not found");
  return ok();
});

export const DELETE = route<Ctx>(async (req, ctx) => {
  await requireApi(req, "marketing.edit");
  const db = await getDb();
  await db.delete(schema.coupons).where(eq(schema.coupons.id, await idParam(ctx)));
  return ok();
});
