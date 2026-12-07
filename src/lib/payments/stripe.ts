import "server-only";
import crypto from "node:crypto";
import type { Order } from "@/db/schema";

const API = "https://api.stripe.com/v1";
const currency = () => (process.env.STRIPE_CURRENCY || "pkr").toLowerCase();

async function stripe<T>(path: string, init: { method?: string; form?: Record<string, string> } = {}): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: init.method || (init.form ? "POST" : "GET"),
    headers: {
      Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: init.form ? new URLSearchParams(init.form) : undefined,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`Stripe: ${json?.error?.message || res.status}`);
  return json as T;
}

/** Creates a hosted Stripe Checkout page for the order total (amounts are in the smallest currency unit). */
export async function createStripeCheckout(order: Order, baseUrl: string): Promise<string> {
  const back = `${baseUrl}/order/${order.number}?t=${order.accessToken}`;
  const session = await stripe<{ id: string; url: string }>("/checkout/sessions", {
    form: {
      mode: "payment",
      success_url: `${baseUrl}/api/payments/stripe/return?order=${order.number}&t=${order.accessToken}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: back,
      client_reference_id: String(order.id),
      "metadata[order_id]": String(order.id),
      ...(order.email ? { customer_email: order.email } : {}),
      "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": currency(),
      "line_items[0][price_data][unit_amount]": String(order.total * 100),
      "line_items[0][price_data][product_data][name]": `Karan Collection order ${order.number}`,
    },
  });
  return session.url;
}

export async function getStripeSession(id: string) {
  return stripe<{ id: string; payment_status: string; metadata: { order_id?: string }; payment_intent: string | null }>(
    `/checkout/sessions/${encodeURIComponent(id)}`,
  );
}

/** Verifies the Stripe-Signature header (v1 HMAC-SHA256, 5 minute tolerance). */
export function verifyStripeSignature(payload: string, header: string | null): boolean {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !header) return false;
  const parts = Object.fromEntries(header.split(",").map(kv => kv.split("=") as [string, string]));
  const t = Number(parts.t);
  if (!t || Math.abs(Date.now() / 1000 - t) > 300) return false;
  const expected = crypto.createHmac("sha256", secret).update(`${t}.${payload}`).digest("hex");
  return header.split(",").some(kv => {
    const [k, v] = kv.split("=");
    return k === "v1" && v.length === expected.length && crypto.timingSafeEqual(Buffer.from(v), Buffer.from(expected));
  });
}
