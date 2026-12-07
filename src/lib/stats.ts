import "server-only";
import { and, desc, gte, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";

const LIVE = sql`${schema.orders.status} not in ('cancelled','refunded')`;
export const STORE_TZ = /^[A-Za-z_]+\/[A-Za-z_]+$/.test(process.env.STORE_TZ || "") ? process.env.STORE_TZ! : "Asia/Karachi";
const TZ = sql.raw(`'${STORE_TZ}'`);
const dayKey = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: STORE_TZ }).format(d);
const localDay = (col: unknown) => sql`to_char(${col} at time zone ${TZ}, 'YYYY-MM-DD')`;

export async function dashboardStats() {
  const db = await getDb();
  const now = new Date();
  const since30 = new Date(now.getTime() - 31 * 864e5);
  const isToday = (col: unknown) => sql`(${col} at time zone ${TZ})::date = (now() at time zone ${TZ})::date`;
  const isThisMonth = sql`date_trunc('month', ${schema.orders.createdAt} at time zone ${TZ}) = date_trunc('month', now() at time zone ${TZ})`;

  const [totals] = await db.select({
    orders: sql<number>`count(*)::int`,
    sales: sql<number>`coalesce(sum(${schema.orders.total}) filter (where ${LIVE}), 0)::int`,
    pending: sql<number>`count(*) filter (where ${schema.orders.status} = 'pending')::int`,
    inProgress: sql<number>`count(*) filter (where ${schema.orders.status} in ('confirmed','processing','packed','shipped','out_for_delivery'))::int`,
    completed: sql<number>`count(*) filter (where ${schema.orders.status} = 'delivered')::int`,
    cancelled: sql<number>`count(*) filter (where ${schema.orders.status} in ('cancelled','refunded'))::int`,
    today: sql<number>`coalesce(sum(${schema.orders.total}) filter (where ${LIVE} and ${isToday(schema.orders.createdAt)}), 0)::int`,
    month: sql<number>`coalesce(sum(${schema.orders.total}) filter (where ${LIVE} and ${isThisMonth}), 0)::int`,
  }).from(schema.orders);

  const [prod] = await db.select({
    total: sql<number>`count(*)::int`,
    visible: sql<number>`count(*) filter (where ${schema.products.visible})::int`,
  }).from(schema.products);

  const lowStock = await db.select({ id: schema.products.id, name: schema.products.name, stock: schema.products.stock, threshold: schema.products.lowStockThreshold, image: sql<string>`${schema.products.images}->>0` })
    .from(schema.products).where(sql`${schema.products.stock} <= ${schema.products.lowStockThreshold}`).orderBy(schema.products.stock).limit(8);

  const recentOrders = await db.select().from(schema.orders).orderBy(desc(schema.orders.createdAt)).limit(6);

  const daily = await db.select({
    day: sql<string>`${localDay(schema.orders.createdAt)}`,
    revenue: sql<number>`coalesce(sum(${schema.orders.total}) filter (where ${LIVE}), 0)::int`,
    orders: sql<number>`count(*)::int`,
  }).from(schema.orders).where(gte(schema.orders.createdAt, since30)).groupBy(sql`1`);

  const views = await db.select({
    day: sql<string>`${localDay(schema.pageViews.createdAt)}`,
    visitors: sql<number>`count(distinct ${schema.pageViews.visitorId})::int`,
    views: sql<number>`count(*)::int`,
  }).from(schema.pageViews).where(gte(schema.pageViews.createdAt, new Date(now.getTime() - 15 * 864e5))).groupBy(sql`1`);

  const [visitorTotals] = await db.select({
    today: sql<number>`count(distinct ${schema.pageViews.visitorId}) filter (where ${isToday(schema.pageViews.createdAt)})::int`,
    month: sql<number>`count(distinct ${schema.pageViews.visitorId})::int`,
    views: sql<number>`count(*)::int`,
  }).from(schema.pageViews).where(gte(schema.pageViews.createdAt, since30));

  const topPages = await db.select({ path: schema.pageViews.path, n: sql<number>`count(*)::int` }).from(schema.pageViews)
    .where(and(gte(schema.pageViews.createdAt, since30), sql`${schema.pageViews.path} like '/product/%'`))
    .groupBy(schema.pageViews.path).orderBy(desc(sql`count(*)`)).limit(5);

  const fill = <T extends { day: string }>(rows: T[], days: number, empty: Omit<T, "day">) =>
    Array.from({ length: days }, (_, i) => {
      const d = dayKey(new Date(now.getTime() - (days - 1 - i) * 864e5));
      const found = rows.find(r => r.day === d);
      return { ...(found || { ...empty, day: d }), day: d.slice(5).replace("-", "/") } as T;
    });

  return {
    totals, products: prod, lowStock, recentOrders,
    sales: fill(daily, 30, { revenue: 0, orders: 0 }),
    visitors: fill(views, 14, { visitors: 0, views: 0 }),
    visitorTotals, topPages,
  };
}
