import { body, checkOrigin, baseUrl, ok, rateLimit, route } from "@/lib/api";
import { createOrder } from "@/lib/orders";
import { createStripeCheckout } from "@/lib/payments/stripe";
import { createPaypalOrder } from "@/lib/payments/paypal";
import { orderSchema } from "../checkout/schemas";

export const POST = route(async (req: Request) => {
  checkOrigin(req);
  rateLimit(req, "order", 8, 10 * 60_000);
  const input = await body(req, orderSchema);
  const order = await createOrder(input);
  const back = `/order/${order.number}?t=${order.accessToken}`;
  let redirect = back;
  try {
    if (order.paymentMethod === "stripe") redirect = await createStripeCheckout(order, baseUrl(req));
    if (order.paymentMethod === "paypal") redirect = await createPaypalOrder(order, baseUrl(req));
  } catch (e) {
    // The order exists either way; the customer can retry payment from the order page.
    console.error(e);
    redirect = `${back}&payment=cancelled`;
  }
  return ok({ number: order.number, token: order.accessToken, redirect });
});
