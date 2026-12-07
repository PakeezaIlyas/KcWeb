import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { baseUrl, body, checkOrigin, HttpError, ok, rateLimit, route } from "@/lib/api";
import { createStripeCheckout } from "@/lib/payments/stripe";
import { createPaypalOrder } from "@/lib/payments/paypal";

export const POST = route<{ params: Promise<{ number: string }> }>(async (req, ctx) => {
  checkOrigin(req);
  rateLimit(req, "pay", 10, 60_000);
  const { token } = await body(req, z.object({ token: z.string().min(10).max(80) }));
  const db = await getDb();
  const order = await db.query.orders.findFirst({ where: and(eq(schema.orders.number, (await ctx.params).number), eq(schema.orders.accessToken, token)) });
  if (!order) throw new HttpError(404, "Order not found");
  if (order.paymentStatus !== "unpaid" || ["cancelled", "refunded"].includes(order.status)) throw new HttpError(409, "This order does not need payment");
  try {
    if (order.paymentMethod === "stripe") return ok({ redirect: await createStripeCheckout(order, baseUrl(req)) });
    if (order.paymentMethod === "paypal") return ok({ redirect: await createPaypalOrder(order, baseUrl(req)) });
  } catch (e) {
    console.error(e);
    throw new HttpError(502, "The payment provider is not responding. Please try again or contact us.");
  }
  throw new HttpError(400, "This order is not paid online");
});
