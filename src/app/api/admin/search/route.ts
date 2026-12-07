import { desc, ilike, or } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { ok, requireApi, route } from "@/lib/api";
import { can } from "@/lib/permissions";
import { money, STATUS_LABEL } from "@/lib/format";

export const GET = route(async (req: Request) => {
  const s = await requireApi(req, "dashboard");
  const q = (new URL(req.url).searchParams.get("q") || "").trim().slice(0, 80);
  if (q.length < 2) return ok({ results: [] });
  const t = `%${q}%`;
  const db = await getDb();
  const results: { type: string; label: string; sub: string; href: string }[] = [];
  if (can(s.user.role, "orders.view")) {
    const rows = await db.select().from(schema.orders)
      .where(or(ilike(schema.orders.number, t), ilike(schema.orders.customerName, t), ilike(schema.orders.phone, t)))
      .orderBy(desc(schema.orders.createdAt)).limit(5);
    rows.forEach(o => results.push({ type: "Order", label: `${o.number} · ${o.customerName}`, sub: `${STATUS_LABEL[o.status]} · ${money(o.total)}`, href: `/admin/orders/${o.id}` }));
  }
  if (can(s.user.role, "products.view")) {
    const rows = await db.select().from(schema.products).where(or(ilike(schema.products.name, t), ilike(schema.products.slug, t))).limit(5);
    rows.forEach(p => results.push({ type: "Product", label: p.name, sub: `${p.stock} in stock`, href: `/admin/products/${p.id}` }));
  }
  if (can(s.user.role, "customers.view")) {
    const rows = await db.select().from(schema.customers)
      .where(or(ilike(schema.customers.name, t), ilike(schema.customers.phone, t), ilike(schema.customers.email, t))).limit(5);
    rows.forEach(c => results.push({ type: "Customer", label: c.name, sub: c.phone, href: `/admin/customers/${c.id}` }));
  }
  return ok({ results });
});
