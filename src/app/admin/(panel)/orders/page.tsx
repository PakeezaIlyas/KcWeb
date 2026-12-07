import Link from "next/link";
import { and, desc, gte, ilike, lte, or, sql, eq, type SQL } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { ORDER_STATUSES } from "@/db/schema";
import { requirePage } from "@/lib/auth";
import { formatDate, money, PAYMENT_LABEL, STATUS_LABEL } from "@/lib/format";
import { Badge, PageHeader, STATUS_TONE } from "@/components/admin/ui";
import { Table, td } from "@/components/admin/Table";
import { Pager, SearchBox, Tabs } from "@/components/admin/Filters";
import { DateRange } from "@/components/admin/DateRange";

export const dynamic = "force-dynamic";
const PER = 30;

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePage("orders.view");
  const sp = await searchParams;
  const db = await getDb();
  const base: SQL[] = [];
  if (sp.q) {
    const t = `%${sp.q.trim()}%`;
    base.push(or(ilike(schema.orders.number, t), ilike(schema.orders.customerName, t), ilike(schema.orders.phone, t), ilike(schema.orders.email, t))!);
  }
  if (sp.from) base.push(gte(schema.orders.createdAt, new Date(sp.from)));
  if (sp.to) base.push(lte(schema.orders.createdAt, new Date(new Date(sp.to).getTime() + 864e5)));
  const counts = await db.select({ status: schema.orders.status, n: sql<number>`count(*)::int` }).from(schema.orders).where(base.length ? and(...base) : undefined).groupBy(schema.orders.status);
  const countOf = (s?: string) => s ? counts.find(c => c.status === s)?.n ?? 0 : counts.reduce((a, c) => a + c.n, 0);
  const where = [...base];
  if (sp.status) where.push(eq(schema.orders.status, sp.status as (typeof ORDER_STATUSES)[number]));
  const cond = where.length ? and(...where) : undefined;
  const page = Math.max(1, Number(sp.page) || 1);
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.orders).where(cond);
  const rows = await db.select().from(schema.orders).where(cond).orderBy(desc(schema.orders.createdAt)).limit(PER).offset((page - 1) * PER);

  return (
    <div>
      <PageHeader title="Orders" subtitle="Every order from the store. Open one to update its status." />
      <div className="mb-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3"><SearchBox placeholder="Order number, name, phone, email..." /><DateRange /></div>
        <Tabs param="status" options={[{ value: "", label: "All", count: countOf() }, ...ORDER_STATUSES.map(s => ({ value: s, label: STATUS_LABEL[s], count: countOf(s) }))]} />
      </div>
      <Table head={["Order", "Date", "Customer", "Items", "Total", "Payment", "Status"]}>
        {rows.map(o => (
          <tr key={o.id} className="hover:bg-black/[0.015]">
            <td className={td}><Link href={`/admin/orders/${o.id}`} className="font-medium hover:underline">{o.number}</Link></td>
            <td className={`${td} whitespace-nowrap text-stone`}>{formatDate(o.createdAt, true)}</td>
            <td className={td}>{o.customerName}<span className="block text-xs text-stone">{o.phone} · {o.city}</span></td>
            <td className={td}>{o.items.reduce((s, i) => s + i.quantity, 0)}</td>
            <td className={`${td} font-medium`}>{money(o.total)}</td>
            <td className={td}><span className="text-xs">{PAYMENT_LABEL[o.paymentMethod]}</span><span className="block"><Badge tone={o.paymentStatus === "paid" ? "green" : o.paymentStatus === "refunded" ? "gray" : "amber"}>{o.paymentStatus}</Badge></span></td>
            <td className={td}><Badge tone={STATUS_TONE[o.status]}>{STATUS_LABEL[o.status]}</Badge></td>
          </tr>
        ))}
        {rows.length === 0 && <tr><td colSpan={7} className="py-14 text-center text-stone">No orders found.</td></tr>}
      </Table>
      <Pager page={page} pages={Math.ceil(n / PER)} />
    </div>
  );
}
