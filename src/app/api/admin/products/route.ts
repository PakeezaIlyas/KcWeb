import { getDb, schema } from "@/db";
import { body, ok, requireApi, route } from "@/lib/api";
import { productSchema } from "./schema";

export const POST = route(async (req: Request) => {
  const s = await requireApi(req, "products.edit");
  const data = await body(req, productSchema);
  const db = await getDb();
  const [p] = await db.insert(schema.products).values(data).returning();
  if (p.stock) await db.insert(schema.inventoryLogs).values({ productId: p.id, change: p.stock, stockAfter: p.stock, reason: "created", userName: s.user.name });
  return ok({ id: p.id });
});
