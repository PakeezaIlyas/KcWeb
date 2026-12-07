import "server-only";
import type { Order } from "@/db/schema";

const base = () => (process.env.PAYPAL_MODE === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com");

async function token(): Promise<string> {
  const auth = Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString("base64");
  const res = await fetch(`${base()}/v1/oauth2/token`, {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials",
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`PayPal auth: ${json.error_description || res.status}`);
  return json.access_token;
}

/**
 * PayPal does not settle PKR, so the order total is converted with PAYPAL_RATE
 * (store currency units per 1 PAYPAL_CURRENCY, e.g. 280 PKR per USD).
 */
export async function createPaypalOrder(order: Order, baseUrl: string): Promise<string> {
  const rate = Number(process.env.PAYPAL_RATE || 280);
  const value = (order.total / rate).toFixed(2);
  const res = await fetch(`${base()}/v2/checkout/orders`, {
    method: "POST",
    headers: { Authorization: `Bearer ${await token()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [{
        reference_id: String(order.id),
        description: `Karan Collection order ${order.number}`,
        amount: { currency_code: process.env.PAYPAL_CURRENCY || "USD", value },
      }],
      application_context: {
        brand_name: "Karan Collection", user_action: "PAY_NOW", shipping_preference: "NO_SHIPPING",
        return_url: `${baseUrl}/api/payments/paypal/return?order=${order.number}&t=${order.accessToken}`,
        cancel_url: `${baseUrl}/order/${order.number}?t=${order.accessToken}`,
      },
    }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`PayPal: ${json.message || res.status}`);
  const approve = (json.links as { rel: string; href: string }[]).find(l => l.rel === "approve" || l.rel === "payer-action");
  if (!approve) throw new Error("PayPal: no approval link");
  return approve.href;
}

export async function capturePaypalOrder(paypalOrderId: string): Promise<{ completed: boolean; referenceId?: string; captureId?: string }> {
  const res = await fetch(`${base()}/v2/checkout/orders/${encodeURIComponent(paypalOrderId)}/capture`, {
    method: "POST",
    headers: { Authorization: `Bearer ${await token()}`, "Content-Type": "application/json" },
  });
  const json = await res.json();
  if (!res.ok && json?.details?.[0]?.issue !== "ORDER_ALREADY_CAPTURED") throw new Error(`PayPal capture: ${json.message || res.status}`);
  const unit = json.purchase_units?.[0];
  return {
    completed: json.status === "COMPLETED" || json?.details?.[0]?.issue === "ORDER_ALREADY_CAPTURED",
    referenceId: unit?.reference_id,
    captureId: unit?.payments?.captures?.[0]?.id,
  };
}
