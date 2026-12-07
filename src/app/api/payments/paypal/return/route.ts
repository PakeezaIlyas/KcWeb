import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { baseUrl } from "@/lib/api";
import { markPaid } from "@/lib/orders";
import { capturePaypalOrder } from "@/lib/payments/paypal";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const db = await getDb();
  const order = await db.query.orders.findFirst({ where: and(eq(schema.orders.number, u.searchParams.get("order") || ""), eq(schema.orders.accessToken, u.searchParams.get("t") || "")) });
  if (!order) return NextResponse.redirect(`${baseUrl(req)}/`);
  const back = `${baseUrl(req)}/order/${order.number}?t=${order.accessToken}`;
  try {
    const res = await capturePaypalOrder(u.searchParams.get("token") || "");
    if (res.completed && res.referenceId === String(order.id) && order.paymentStatus !== "paid") await markPaid(order.id, `paypal:${res.captureId || ""}`);
    return NextResponse.redirect(res.completed ? back : `${back}&payment=cancelled`);
  } catch (e) {
    console.error(e);
    return NextResponse.redirect(`${back}&payment=cancelled`);
  }
}
