import Link from "next/link";
import { asc, desc, eq, ilike, sql, and, type SQL } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requirePage } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { Badge, Card, PageHeader } from "@/components/admin/ui";
import { Table, td } from "@/components/admin/Table";
import { SearchBox, Tabs } from "@/components/admin/Filters";
import { StockAdjust } from "@/components/admin/StockAdjust";
import { Img } from "@/components/ui/Img";

export const dynamic = "force-dynamic";

export default async function InventoryPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePage("inventory.edit");
  const sp = await searchParams;
  const db = await getDb();
  const where: SQL[] = [];
  if (sp.q) where.push(ilike(schema.products.name, `%${sp.q}%`));
  if (sp.stock === "low") where.push(sql`${schema.products.stock} > 0 and ${schema.products.stock} <= ${schema.products.lowStockThreshold}`);
  if (sp.stock === "out") where.push(sql`${schema.products.stock} <= 0`);
  if (sp.stock === "in") where.push(sql`${schema.products.stock} > ${schema.products.lowStockThreshold}`);
  const rows = await db.select().from(schema.products).where(where.length ? and(...where) : undefined).orderBy(asc(schema.products.stock), asc(schema.products.name));
  const [c] = await db.select({
    units: sql<number>`coalesce(sum(${schema.products.stock}),0)::int`,
    low: sql<number>`count(*) filter (where ${schema.products.stock} > 0 and ${schema.products.stock} <= ${schema.products.lowStockThreshold})::int`,
    out: sql<number>`count(*) filter (where ${schema.products.stock} <= 0)::int`,
  }).from(schema.products);
  const log = await db.select({ l: schema.inventoryLogs, name: schema.products.name }).from(schema.inventoryLogs)
    .innerJoin(schema.products, eq(schema.products.id, schema.inventoryLogs.productId)).orderBy(desc(schema.inventoryLogs.createdAt)).limit(40);

  return (
    <div>
      <PageHeader title="Inventory" subtitle="Stock goes down automatically with each order and back up when an order is cancelled or refunded." />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[["Units in stock", c.units, "gray"], ["Low stock", c.low, "amber"], ["Out of stock", c.out, "red"]].map(([l, v, t]) => (
          <div key={l as string} className="rounded-2xl border border-black/[0.06] bg-white p-5"><p className="text-xs text-stone">{l}</p><p className={`mt-1 text-2xl font-semibold ${t === "red" ? "text-red-700" : t === "amber" ? "text-amber-700" : ""}`}>{v}</p></div>
        ))}
      </div>
      <div className="mb-5 flex flex-col gap-3">
        <SearchBox placeholder="Search products..." />
        <Tabs param="stock" options={[{ value: "", label: "All" }, { value: "in", label: "In stock" }, { value: "low", label: "Low stock" }, { value: "out", label: "Out of stock" }]} />
      </div>
      <Table head={["Product", "Stock", "Alert at", "Status", "Adjust"]}>
        {rows.map(p => (
          <tr key={p.id}>
            <td className={td}><Link href={`/admin/products/${p.id}`} className="flex items-center gap-3"><span className="relative h-10 w-8 shrink-0 overflow-hidden rounded bg-beige"><Img src={p.images[0]} alt="" fill sizes="32px" className="object-cover" /></span><span className="hover:underline">{p.name}</span></Link></td>
            <td className={`${td} text-lg font-semibold tabular-nums`}>{p.stock}</td>
            <td className={`${td} text-stone`}>{p.lowStockThreshold}</td>
            <td className={td}><Badge tone={p.stock <= 0 ? "red" : p.stock <= p.lowStockThreshold ? "amber" : "green"}>{p.stock <= 0 ? "Out of stock" : p.stock <= p.lowStockThreshold ? "Low stock" : "In stock"}</Badge></td>
            <td className={td}><StockAdjust id={p.id} /></td>
          </tr>
        ))}
      </Table>
      <Card className="mt-6" title="Inventory history">
        {log.length === 0 ? <p className="text-sm text-stone">No stock movements yet.</p> : (
          <ul className="divide-y divide-black/5 text-sm">
            {log.map(({ l, name }) => (
              <li key={l.id} className="grid grid-cols-[150px_1fr_70px_auto] items-center gap-3 py-2">
                <span className="text-stone">{formatDate(l.createdAt, true)}</span>
                <Link href={`/admin/products/${l.productId}`} className="truncate hover:underline">{name}</Link>
                <span className={l.change >= 0 ? "text-emerald-700" : "text-red-700"}>{l.change > 0 ? `+${l.change}` : l.change}</span>
                <span className="text-xs capitalize text-stone">{l.reason}{l.orderId ? <> · <Link href={`/admin/orders/${l.orderId}`} className="underline">order</Link></> : ""}{l.userName && ` · ${l.userName}`} → {l.stockAfter}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
