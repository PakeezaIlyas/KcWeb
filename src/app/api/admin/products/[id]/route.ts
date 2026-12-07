import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { body, HttpError, idParam, ok, requireApi, route } from "@/lib/api";
import { notify } from "@/lib/notify";
import { productBase } from "../schema";

type Ctx = { params: Promise<{ id: string }> };
const partial = productBase.partial();

export const PATCH = route<Ctx>(async (req, ctx) => {
  const s = await requireApi(req, "products.edit");
  const id = await idParam(ctx);
  const data = await body(req, partial);
  const db = await getDb();
  const before = await db.query.products.findFirst({ where: eq(schema.products.id, id) });
  if (!before) throw new HttpError(404, "Product not found");
  const price = data.price ?? before.price;
  const sale = data.salePrice === undefined ? before.salePrice : data.salePrice;
  if (sale != null && sale >= price) throw new HttpError(400, "Sale price must be lower than the price");
  const [p] = await db.update(schema.products).set({ ...data, updatedAt: new Date() }).where(eq(schema.products.id, id)).returning();
  if (data.stock != null && data.stock !== before.stock) {
    await db.insert(schema.inventoryLogs).values({ productId: id, change: data.stock - before.stock, stockAfter: data.stock, reason: "adjustment", userName: s.user.name });
    if (p.stock <= p.lowStockThreshold) await notify("stock", p.stock <= 0 ? `Out of stock: ${p.name}` : `Low stock: ${p.name}`, `${p.stock} left`, `/admin/products/${p.id}`);
  }
  if (data.price != null || data.salePrice !== undefined) {
    // The owner has set a real price for this seeded product: drop it from the "sample prices" reminder.
    const setup = await db.query.settings.findFirst({ where: eq(schema.settings.key, "setup") });
    const ids = ((setup?.value as { samplePriceIds?: number[] } | undefined)?.samplePriceIds ?? []);
    if (ids.includes(id)) {
      const value = { samplePriceIds: ids.filter(x => x !== id) };
      await db.update(schema.settings).set({ value }).where(eq(schema.settings.key, "setup"));
    }
  }
  return ok({ id: p.id });
});

export const DELETE = route<Ctx>(async (req, ctx) => {
  await requireApi(req, "products.delete");
  const id = await idParam(ctx);
  const db = await getDb();
  const res = await db.delete(schema.products).where(eq(schema.products.id, id)).returning({ id: schema.products.id });
  if (!res.length) throw new HttpError(404, "Product not found");
  return ok();
});
