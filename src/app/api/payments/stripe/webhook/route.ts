import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { markPaid } from "@/lib/orders";
import { verifyStripeSignature } from "@/lib/payments/stripe";

/** Optional: set STRIPE_WEBHOOK_SECRET and point a Stripe webhook (checkout.session.completed) here. */
export async function POST(req: Request) {
  const payload = await req.text();
  if (!verifyStripeSignature(payload, req.headers.get("stripe-signature"))) return new Response("bad signature", { status: 400 });
  const event = JSON.parse(payload);
  if (event.type === "checkout.session.completed" && event.data?.object?.payment_status === "paid") {
    const id = Number(event.data.object.metadata?.order_id);
    const db = await getDb();
    const order = id ? await db.query.orders.findFirst({ where: eq(schema.orders.id, id) }) : undefined;
    if (order && order.paymentStatus !== "paid") await markPaid(order.id, `stripe:${event.data.object.payment_intent || event.data.object.id}`);
  }
  return new Response("ok");
}
