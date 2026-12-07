import "server-only";
import { and, desc, gte, lt, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { STORE_TZ } from "@/lib/stats";
import { PAYMENT_LABEL, STATUS_LABEL } from "@/lib/format";

export type ReportData = Awaited<ReturnType<typeof buildReport>>;
const TZ = sql.raw(`'${STORE_TZ}'`);

/** from/to are YYYY-MM-DD dates in the store time zone, inclusive. */
export async function buildReport(from: string, to: string) {
  const db = await getDb();
  const start = sql`(${from}::date)::timestamp at time zone ${TZ}`;
  const end = sql`((${to}::date + 1))::timestamp at time zone ${TZ}`;
  const inRange = and(gte(schema.orders.createdAt, start), lt(schema.orders.createdAt, end));
  const live = sql`${schema.orders.status} not in ('cancelled','refunded')`;

  const orders = await db.select().from(schema.orders).where(inRange).orderBy(desc(schema.orders.createdAt));
  const liveOrders = orders.filter(o => o.status !== "cancelled" && o.status !== "refunded");

  const daily = await db.select({
    day: sql<string>`to_char(${schema.orders.createdAt} at time zone ${TZ}, 'YYYY-MM-DD')`,
    orders: sql<number>`count(*) filter (where ${live})::int`,
    revenue: sql<number>`coalesce(sum(${schema.orders.total}) filter (where ${live}), 0)::int`,
    discounts: sql<number>`coalesce(sum(${schema.orders.discount}) filter (where ${live}), 0)::int`,
    shipping: sql<number>`coalesce(sum(${schema.orders.shipping}) filter (where ${live}), 0)::int`,
  }).from(schema.orders).where(inRange).groupBy(sql`1`).orderBy(sql`1`);

  const productMap = new Map<string, { name: string; units: number; revenue: number }>();
  for (const o of liveOrders) for (const i of o.items) {
    const p = productMap.get(String(i.productId)) || { name: i.name, units: 0, revenue: 0 };
    p.units += i.quantity; p.revenue += i.unitPrice * i.quantity;
    productMap.set(String(i.productId), p);
  }
  const products = [...productMap.values()].sort((a, b) => b.revenue - a.revenue);

  const custMap = new Map<string, { name: string; phone: string; city: string; orders: number; spent: number }>();
  for (const o of liveOrders) {
    const c = custMap.get(o.phone) || { name: o.customerName, phone: o.phone, city: o.city, orders: 0, spent: 0 };
    c.orders += 1; c.spent += o.total;
    custMap.set(o.phone, c);
  }
  const customers = [...custMap.values()].sort((a, b) => b.spent - a.spent);

  const [{ newCustomers }] = await db.select({ newCustomers: sql<number>`count(*)::int` }).from(schema.customers)
    .where(and(gte(schema.customers.createdAt, start), lt(schema.customers.createdAt, end)));

  const byStatus = Object.entries(orders.reduce<Record<string, number>>((m, o) => ({ ...m, [o.status]: (m[o.status] || 0) + 1 }), {}))
    .map(([s, n]) => ({ status: STATUS_LABEL[s] || s, orders: n }));
  const byPayment = Object.entries(liveOrders.reduce<Record<string, { orders: number; revenue: number }>>((m, o) => {
    const k = PAYMENT_LABEL[o.paymentMethod] || o.paymentMethod;
    m[k] = { orders: (m[k]?.orders || 0) + 1, revenue: (m[k]?.revenue || 0) + o.total };
    return m;
  }, {})).map(([method, v]) => ({ method, ...v }));

  const revenue = liveOrders.reduce((s, o) => s + o.total, 0);
  return {
    from, to,
    summary: {
      revenue, orders: orders.length, liveOrders: liveOrders.length,
      cancelled: orders.length - liveOrders.length,
      averageOrder: liveOrders.length ? Math.round(revenue / liveOrders.length) : 0,
      units: liveOrders.reduce((s, o) => s + o.items.reduce((a, i) => a + i.quantity, 0), 0),
      discounts: liveOrders.reduce((s, o) => s + o.discount, 0),
      shipping: liveOrders.reduce((s, o) => s + o.shipping, 0),
      newCustomers,
    },
    daily, products, customers, byStatus, byPayment,
    orders: orders.map(o => ({
      number: o.number, date: o.createdAt.toISOString(), customer: o.customerName, phone: o.phone, city: o.city,
      items: o.items.reduce((s, i) => s + i.quantity, 0), subtotal: o.subtotal, discount: o.discount, shipping: o.shipping, total: o.total,
      payment: PAYMENT_LABEL[o.paymentMethod] || o.paymentMethod, paymentStatus: o.paymentStatus, status: STATUS_LABEL[o.status] || o.status,
    })),
  };
}
