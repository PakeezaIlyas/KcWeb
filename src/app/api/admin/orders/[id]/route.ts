import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { ORDER_STATUSES } from "@/db/schema";
import { body, HttpError, idParam, ok, requireApi, route } from "@/lib/api";
import { setOrderStatus } from "@/lib/orders";

export const PATCH = route<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  const s = await requireApi(req, "orders.edit");
  const id = await idParam(ctx);
  const data = await body(req, z.object({
    status: z.enum(ORDER_STATUSES).optional(),
    note: z.string().trim().max(300).optional(),
    paymentStatus: z.enum(["unpaid", "paid", "refunded"]).optional(),
  }));
  const db = await getDb();
  const order = await db.query.orders.findFirst({ where: eq(schema.orders.id, id) });
  if (!order) throw new HttpError(404, "Order not found");
  if (data.status && data.status !== order.status) {
    await setOrderStatus(id, data.status, s.user.name, data.note);
  } else if (data.note) {
    await db.update(schema.orders).set({
      history: [...order.history, { status: order.status, at: new Date().toISOString(), by: s.user.name, note: data.note }], updatedAt: new Date(),
    }).where(eq(schema.orders.id, id));
  }
  if (data.paymentStatus) {
    await db.update(schema.orders).set({ paymentStatus: data.paymentStatus, updatedAt: new Date() }).where(eq(schema.orders.id, id));
  }
  return ok();
});
