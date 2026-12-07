import "server-only";
import crypto from "node:crypto";
import { and, eq, gte, inArray, sql } from "drizzle-orm";
import { getDb, schema, type DB } from "@/db";
import type { Coupon, OrderItem, OrderStatus, PaymentMethod } from "@/db/schema";
import { HttpError } from "./api";
import { effectivePrice, STATUS_LABEL, money } from "./format";
import { getSettings, paymentAvailability, shippingFor } from "./settings";
import { notify } from "./notify";

export type CartLine = { productId: number; quantity: number; size?: string; color?: string };
export type CheckoutInput = {
  name: string; phone: string; email: string; address: string; city: string; notes?: string;
  items: CartLine[]; couponCode?: string; paymentMethod: PaymentMethod;
};

type Tx = Parameters<Parameters<DB["transaction"]>[0]>[0];

export function couponDiscount(c: Coupon, subtotal: number): number {
  if (c.type === "percent") return Math.min(subtotal, Math.round((subtotal * Math.min(c.value, 100)) / 100));
  return Math.min(subtotal, c.value);
}

export function couponProblem(c: Coupon | undefined, subtotal: number): string | null {
  if (!c || !c.active) return "This code is not valid";
  if (c.expiresAt && c.expiresAt.getTime() < Date.now()) return "This code has expired";
  if (c.usageLimit != null && c.usedCount >= c.usageLimit) return "This code has reached its usage limit";
  if (subtotal < c.minOrder) return `This code needs an order of at least ${money(c.minOrder)}`;
  return null;
}

export async function findCoupon(code: string) {
  const db = await getDb();
  return db.query.coupons.findFirst({ where: eq(schema.coupons.code, code.trim().toUpperCase()) });
}

/** Prices the cart from the database, never from the browser. */
export async function priceCart(lines: CartLine[], couponCode: string | undefined, city: string) {
  const db = await getDb();
  const settings = await getSettings();
  const ids = [...new Set(lines.map(l => l.productId))];
  const rows = ids.length ? await db.select().from(schema.products).where(inArray(schema.products.id, ids)) : [];
  const byId = new Map(rows.map(p => [p.id, p]));

  const items: OrderItem[] = [];
  const problems: string[] = [];
  for (const l of lines) {
    const p = byId.get(l.productId);
    if (!p || !p.visible) { problems.push("A product in your bag is no longer available"); continue; }
    const qty = Math.max(1, Math.min(99, Math.floor(l.quantity)));
    if (p.sizes.length && (!l.size || !p.sizes.includes(l.size))) problems.push(`Choose a size for ${p.name}`);
    if (p.colors.length && (!l.color || !p.colors.some(c => c.name === l.color))) problems.push(`Choose a colour for ${p.name}`);
    items.push({
      productId: p.id, name: p.name, slug: p.slug, image: p.images[0] || "",
      size: p.sizes.length ? l.size : undefined, color: p.colors.length ? l.color : undefined,
      unitPrice: effectivePrice(p), quantity: qty,
    });
  }
  // Stock check across lines of the same product (different sizes/colours share stock)
  const wanted = new Map<number, number>();
  items.forEach(i => wanted.set(i.productId, (wanted.get(i.productId) || 0) + i.quantity));
  for (const [id, q] of wanted) {
    const p = byId.get(id)!;
    if (p.stock < q) problems.push(p.stock <= 0 ? `${p.name} is out of stock` : `Only ${p.stock} of ${p.name} left`);
  }

  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  let discount = 0;
  let coupon: Coupon | undefined;
  let couponError: string | null = null;
  if (couponCode?.trim()) {
    coupon = await findCoupon(couponCode);
    couponError = couponProblem(coupon, subtotal);
    if (!couponError && coupon) discount = couponDiscount(coupon, subtotal);
  }
  const ship = shippingFor(settings, subtotal - discount, city || "");
  if (!ship.allowed) problems.push(`We do not deliver to ${city} yet`);
  return {
    items, subtotal, discount, shipping: ship.fee, total: subtotal - discount + ship.fee,
    coupon: couponError ? undefined : coupon, couponError, problems, settings,
  };
}

function orderNumber() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `KC${ymd}${crypto.randomInt(1000, 9999)}`;
}

async function logStock(tx: Tx, productId: number, change: number, reason: string, orderId: number | null, userName: string) {
  const [p] = await tx.select({ stock: schema.products.stock }).from(schema.products).where(eq(schema.products.id, productId));
  await tx.insert(schema.inventoryLogs).values({ productId, change, stockAfter: p?.stock ?? 0, reason, orderId, userName });
}

/** Takes stock for each line; throws if any product ran out meanwhile. */
async function reserve(tx: Tx, items: OrderItem[], orderId: number | null, userName: string) {
  for (const i of items) {
    const res = await tx.update(schema.products)
      .set({ stock: sql`${schema.products.stock} - ${i.quantity}`, updatedAt: new Date() })
      .where(and(eq(schema.products.id, i.productId), gte(schema.products.stock, i.quantity)))
      .returning({ id: schema.products.id });
    if (!res.length) throw new HttpError(409, `${i.name} just sold out. Please update your bag.`);
    await logStock(tx, i.productId, -i.quantity, "order", orderId, userName);
  }
}

async function release(tx: Tx, items: OrderItem[], orderId: number, reason: string, userName: string) {
  for (const i of items) {
    await tx.update(schema.products)
      .set({ stock: sql`${schema.products.stock} + ${i.quantity}`, updatedAt: new Date() })
      .where(eq(schema.products.id, i.productId));
    await logStock(tx, i.productId, i.quantity, reason, orderId, userName);
  }
}

async function lowStockAlerts(productIds: number[]) {
  const db = await getDb();
  if (!productIds.length) return;
  const rows = await db.select().from(schema.products).where(inArray(schema.products.id, productIds));
  for (const p of rows) {
    if (p.stock <= p.lowStockThreshold) {
      await notify("stock", p.stock <= 0 ? `Out of stock: ${p.name}` : `Low stock: ${p.name}`,
        `${p.stock} left`, `/admin/products/${p.id}`);
    }
  }
}

export async function createOrder(input: CheckoutInput) {
  const db = await getDb();
  const priced = await priceCart(input.items, input.couponCode, input.city);
  if (!priced.items.length) throw new HttpError(400, "Your bag is empty");
  if (priced.problems.length) throw new HttpError(409, priced.problems[0]);
  if (priced.couponError) throw new HttpError(409, priced.couponError);
  const available = paymentAvailability(priced.settings);
  if (!available[input.paymentMethod]) throw new HttpError(400, "That payment method is not available");

  const phone = input.phone.replace(/[^\d+]/g, "");
  let customer = await db.query.customers.findFirst({ where: eq(schema.customers.phone, phone) });
  if (customer?.blocked) throw new HttpError(403, "We are unable to accept orders from this number. Please contact us on WhatsApp.");
  const isNewCustomer = !customer;

  const order = await db.transaction(async tx => {
    if (!customer) {
      [customer] = await tx.insert(schema.customers).values({
        name: input.name, phone, email: input.email, address: input.address, city: input.city,
      }).returning();
    } else {
      await tx.update(schema.customers).set({
        name: input.name, email: input.email || customer.email, address: input.address, city: input.city,
      }).where(eq(schema.customers.id, customer.id));
    }
    if (priced.coupon) {
      await tx.update(schema.coupons).set({ usedCount: sql`${schema.coupons.usedCount} + 1` })
        .where(eq(schema.coupons.id, priced.coupon.id));
    }
    const [o] = await tx.insert(schema.orders).values({
      number: orderNumber(), accessToken: crypto.randomBytes(16).toString("hex"),
      customerId: customer!.id, customerName: input.name, phone, email: input.email,
      address: input.address, city: input.city, notes: input.notes || "",
      items: priced.items, subtotal: priced.subtotal, discount: priced.discount, shipping: priced.shipping,
      total: priced.total, couponCode: priced.coupon?.code ?? null, paymentMethod: input.paymentMethod,
      history: [{ status: "pending", at: new Date().toISOString(), by: "Customer" }],
    }).returning();
    await reserve(tx, priced.items, o.id, "Checkout");
    return o;
  });

  await notify("order", `New order ${order.number}`, `${order.customerName} · ${money(order.total)} · ${order.items.length} item(s)`, `/admin/orders/${order.id}`);
  if (isNewCustomer) await notify("customer", `New customer: ${order.customerName}`, order.phone, `/admin/customers/${order.customerId}`);
  await lowStockAlerts(priced.items.map(i => i.productId));
  return order;
}

const RELEASED: OrderStatus[] = ["cancelled", "refunded"];

export async function setOrderStatus(orderId: number, status: OrderStatus, by: string, note?: string) {
  const db = await getDb();
  const order = await db.query.orders.findFirst({ where: eq(schema.orders.id, orderId) });
  if (!order) throw new HttpError(404, "Order not found");
  if (order.status === status) return order;

  const wasReleased = RELEASED.includes(order.status);
  const nowReleased = RELEASED.includes(status);
  const updated = await db.transaction(async tx => {
    if (!wasReleased && nowReleased) await release(tx, order.items, order.id, status === "refunded" ? "refund" : "cancel", by);
    if (wasReleased && !nowReleased) await reserve(tx, order.items, order.id, by);
    const paymentStatus =
      status === "refunded" && order.paymentStatus === "paid" ? "refunded"
      : status === "delivered" && order.paymentMethod === "cod" ? "paid"
      : order.paymentStatus;
    const [o] = await tx.update(schema.orders).set({
      status, paymentStatus, updatedAt: new Date(),
      history: [...order.history, { status, at: new Date().toISOString(), by, note }],
    }).where(eq(schema.orders.id, orderId)).returning();
    return o;
  });
  if (status === "cancelled") await notify("cancel", `Order ${order.number} cancelled`, `by ${by}`, `/admin/orders/${order.id}`);
  if (wasReleased && !nowReleased) await lowStockAlerts(order.items.map(i => i.productId));
  return updated;
}

export async function cancelByCustomer(number: string, token: string) {
  const db = await getDb();
  const order = await db.query.orders.findFirst({ where: and(eq(schema.orders.number, number), eq(schema.orders.accessToken, token)) });
  if (!order) throw new HttpError(404, "Order not found");
  if (!["pending", "confirmed"].includes(order.status)) throw new HttpError(409, `This order is already ${STATUS_LABEL[order.status].toLowerCase()} and can no longer be cancelled online. Please contact us.`);
  return setOrderStatus(order.id, "cancelled", "Customer");
}

export async function markPaid(orderId: number, ref: string) {
  const db = await getDb();
  const [o] = await db.update(schema.orders).set({ paymentStatus: "paid", paymentRef: ref, updatedAt: new Date() })
    .where(eq(schema.orders.id, orderId)).returning();
  if (o && o.status === "pending") await setOrderStatus(o.id, "confirmed", "Payment", `Paid online (${ref})`);
  return o;
}

export async function adjustStock(productId: number, change: number, reason: string, userName: string) {
  const db = await getDb();
  return db.transaction(async tx => {
    const res = await tx.update(schema.products)
      .set({ stock: sql`greatest(0, ${schema.products.stock} + ${change})`, updatedAt: new Date() })
      .where(eq(schema.products.id, productId)).returning();
    if (!res.length) throw new HttpError(404, "Product not found");
    await logStock(tx, productId, change, reason, null, userName);
    return res[0];
  }).then(async p => { await lowStockAlerts([p.id]); return p; });
}
