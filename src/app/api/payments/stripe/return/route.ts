import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { baseUrl } from "@/lib/api";
import { markPaid } from "@/lib/orders";
import { getStripeSession } from "@/lib/payments/stripe";

/** Stripe redirects here after payment; we confirm with Stripe's API before marking the order paid. */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const number = u.searchParams.get("order") || "";
  const token = u.searchParams.get("t") || "";
  const sessionId = u.searchParams.get("session_id") || "";
  const db = await getDb();
  const order = await db.query.orders.findFirst({ where: and(eq(schema.orders.number, number), eq(schema.orders.accessToken, token)) });
  if (!order) return NextResponse.redirect(`${baseUrl(req)}/`);
  const back = `${baseUrl(req)}/order/${order.number}?t=${order.accessToken}`;
  try {
    const s = await getStripeSession(sessionId);
    if (s.payment_status === "paid" && s.metadata.order_id === String(order.id) && order.paymentStatus !== "paid") {
      await markPaid(order.id, `stripe:${s.payment_intent || s.id}`);
    }
    return NextResponse.redirect(back);
  } catch (e) {
    console.error(e);
    return NextResponse.redirect(`${back}&payment=cancelled`);
  }
}
