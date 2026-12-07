import { getDb, schema } from "@/db";
import { body, ok, requireApi, route } from "@/lib/api";
import { couponSchema } from "./schema";

export const POST = route(async (req: Request) => {
  await requireApi(req, "marketing.edit");
  const data = await body(req, couponSchema);
  const db = await getDb();
  const [c] = await db.insert(schema.coupons).values(data).returning();
  return ok({ id: c.id });
});
