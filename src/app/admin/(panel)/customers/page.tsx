import Link from "next/link";
import { and, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requirePage } from "@/lib/auth";
import { formatDate, money } from "@/lib/format";
import { Badge, PageHeader } from "@/components/admin/ui";
import { Table, td } from "@/components/admin/Table";
import { Pager, SearchBox, Tabs } from "@/components/admin/Filters";

export const dynamic = "force-dynamic";
const PER = 30;

export default async function CustomersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePage("customers.view");
  const sp = await searchParams;
  const db = await getDb();
  const where: SQL[] = [];
  if (sp.q) { const t = `%${sp.q.trim()}%`; where.push(or(ilike(schema.customers.name, t), ilike(schema.customers.phone, t), ilike(schema.customers.email, t), ilike(schema.customers.city, t))!); }
  if (sp.filter === "blocked") where.push(eq(schema.customers.blocked, true));
  const cond = where.length ? and(...where) : undefined;
  const page = Math.max(1, Number(sp.page) || 1);
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.customers).where(cond);
  const orderCount = sql<number>`(select count(*)::int from ${schema.orders} o where o.customer_id = ${schema.customers.id})`;
  const spent = sql<number>`(select coalesce(sum(o.total),0)::int from ${schema.orders} o where o.customer_id = ${schema.customers.id} and o.status not in ('cancelled','refunded'))`;
  const lastOrder = sql<Date | null>`(select max(o.created_at) from ${schema.orders} o where o.customer_id = ${schema.customers.id})`;
  const sort = sp.sort === "spent" ? desc(spent) : sp.sort === "orders" ? desc(orderCount) : desc(schema.customers.createdAt);
  const rows = await db.select({ c: schema.customers, orders: orderCount, spent, last: lastOrder }).from(schema.customers).where(cond).orderBy(sort).limit(PER).offset((page - 1) * PER);

  return (
    <div>
      <PageHeader title="Customers" subtitle={`${n} customer${n === 1 ? "" : "s"}. Customers are created automatically at checkout.`} />
      <div className="mb-5 flex flex-col gap-3">
        <SearchBox placeholder="Name, phone, email, city..." />
        <div className="flex flex-wrap gap-3">
          <Tabs param="filter" options={[{ value: "", label: "All" }, { value: "blocked", label: "Blocked" }]} />
          <Tabs param="sort" options={[{ value: "", label: "Newest" }, { value: "spent", label: "Top spending" }, { value: "orders", label: "Most orders" }]} />
        </div>
      </div>
      <Table head={["Customer", "Phone", "City", "Orders", "Total spent", "Last order", ""]}>
        {rows.map(({ c, orders, spent, last }) => (
          <tr key={c.id} className="hover:bg-black/[0.015]">
            <td className={td}><Link href={`/admin/customers/${c.id}`} className="font-medium hover:underline">{c.name}</Link><span className="block text-xs text-stone">{c.email}</span></td>
            <td className={td}>{c.phone}</td>
            <td className={td}>{c.city}</td>
            <td className={td}>{orders}</td>
            <td className={`${td} font-medium`}>{money(spent)}</td>
            <td className={`${td} text-stone`}>{last ? formatDate(last) : "—"}</td>
            <td className={td}>{c.blocked && <Badge tone="red">Blocked</Badge>}</td>
          </tr>
        ))}
        {rows.length === 0 && <tr><td colSpan={7} className="py-14 text-center text-stone">No customers yet.</td></tr>}
      </Table>
      <Pager page={page} pages={Math.ceil(n / PER)} />
    </div>
  );
}
