import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requirePage } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { formatDate, money, STATUS_LABEL } from "@/lib/format";
import { Badge, Card, PageHeader, STATUS_TONE } from "@/components/admin/ui";
import { CustomerActions } from "@/components/admin/CustomerActions";

export const dynamic = "force-dynamic";

export default async function CustomerDetail({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await requirePage("customers.view");
  const id = Number((await params).id);
  const db = await getDb();
  const c = await db.query.customers.findFirst({ where: eq(schema.customers.id, id) });
  if (!c) notFound();
  const orders = await db.select().from(schema.orders).where(eq(schema.orders.customerId, id)).orderBy(desc(schema.orders.createdAt));
  const live = orders.filter(o => !["cancelled", "refunded"].includes(o.status));
  const spent = live.reduce((s, o) => s + o.total, 0);
  return (
    <div>
      <PageHeader title={c.name} subtitle={<span className="flex items-center gap-2">Customer since {formatDate(c.createdAt)} {c.blocked && <Badge tone="red">Blocked</Badge>}</span>}
        actions={<CustomerActions id={c.id} blocked={c.blocked} canEdit={can(user.role, "customers.edit")} />} />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[["Total spent", money(spent)], ["Orders", String(orders.length)], ["Average order", money(live.length ? spent / live.length : 0)]].map(([l, v]) => (
          <div key={l} className="rounded-2xl border border-black/[0.06] bg-white p-5"><p className="text-xs text-stone">{l}</p><p className="mt-1 text-2xl font-semibold">{v}</p></div>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <Card title="Order history">
          {orders.length === 0 ? <p className="text-sm text-stone">No orders.</p> : (
            <div className="divide-y divide-black/5">
              {orders.map(o => (
                <Link key={o.id} href={`/admin/orders/${o.id}`} className="grid grid-cols-[1fr_auto_auto] items-center gap-4 py-3 text-sm hover:opacity-80">
                  <span><b>{o.number}</b><span className="block text-xs text-stone">{formatDate(o.createdAt, true)} · {o.items.length} item(s)</span></span>
                  <Badge tone={STATUS_TONE[o.status]}>{STATUS_LABEL[o.status]}</Badge>
                  <span className="w-24 text-right font-medium">{money(o.total)}</span>
                </Link>
              ))}
            </div>
          )}
        </Card>
        <Card title="Contact">
          <dl className="flex flex-col gap-3 text-sm">
            <div><dt className="text-xs text-stone">Phone</dt><dd>{c.phone}</dd></div>
            <div><dt className="text-xs text-stone">Email</dt><dd>{c.email || "—"}</dd></div>
            <div><dt className="text-xs text-stone">Address</dt><dd>{c.address || "—"}{c.city && `, ${c.city}`}</dd></div>
          </dl>
        </Card>
      </div>
    </div>
  );
}
