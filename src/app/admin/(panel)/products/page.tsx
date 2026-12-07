import Link from "next/link";
import { and, asc, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { Plus } from "lucide-react";
import { getDb, schema } from "@/db";
import { requirePage } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { money } from "@/lib/format";
import { Badge, PageHeader } from "@/components/admin/ui";
import { Table, td } from "@/components/admin/Table";
import { Pager, SearchBox, Tabs } from "@/components/admin/Filters";
import { QuickToggle } from "@/components/admin/QuickToggle";
import { Img } from "@/components/ui/Img";

export const dynamic = "force-dynamic";
const PER = 25;

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { user } = await requirePage("products.view");
  const sp = await searchParams;
  const db = await getDb();
  const cats = await db.select().from(schema.categories).orderBy(asc(schema.categories.sortOrder));
  const where: SQL[] = [];
  if (sp.q) where.push(or(ilike(schema.products.name, `%${sp.q}%`), ilike(schema.products.slug, `%${sp.q}%`))!);
  if (sp.category) where.push(eq(schema.products.categoryId, Number(sp.category)));
  if (sp.status === "live") where.push(eq(schema.products.visible, true));
  if (sp.status === "hidden") where.push(eq(schema.products.visible, false));
  if (sp.status === "featured") where.push(eq(schema.products.featured, true));
  if (sp.status === "sale") where.push(sql`${schema.products.salePrice} is not null`);
  if (sp.status === "low") where.push(sql`${schema.products.stock} <= ${schema.products.lowStockThreshold}`);
  const page = Math.max(1, Number(sp.page) || 1);
  const cond = where.length ? and(...where) : undefined;
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.products).where(cond);
  const rows = await db.select().from(schema.products).where(cond).orderBy(desc(schema.products.updatedAt)).limit(PER).offset((page - 1) * PER);
  const catName = new Map(cats.map(c => [c.id, c.name]));
  const editable = can(user.role, "products.edit");

  return (
    <div>
      <PageHeader title="Products" subtitle={`${n} product${n === 1 ? "" : "s"}. Changes appear on the store immediately.`}
        actions={editable && <Link href="/admin/products/new" className="inline-flex h-10 items-center gap-2 rounded-xl bg-ink px-4 text-sm font-medium text-white hover:bg-ink-soft"><Plus size={16} />Add product</Link>} />
      <div className="mb-5 flex flex-col gap-3">
        <SearchBox placeholder="Search products..." />
        <Tabs param="status" options={[{ value: "", label: "All" }, { value: "live", label: "Visible" }, { value: "hidden", label: "Hidden" }, { value: "featured", label: "Featured" }, { value: "sale", label: "On sale" }, { value: "low", label: "Low stock" }]} />
        <Tabs param="category" options={[{ value: "", label: "All categories" }, ...cats.map(c => ({ value: String(c.id), label: c.name }))]} />
      </div>
      <Table head={["Product", "Category", "Price", "Stock", "Visible", "Featured"]}>
        {rows.map(p => (
          <tr key={p.id} className="hover:bg-black/[0.015]">
            <td className={td}>
              <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3">
                <span className="relative h-12 w-10 shrink-0 overflow-hidden rounded-lg bg-beige"><Img src={p.images[0]} alt="" fill sizes="40px" className="object-cover" /></span>
                <span className="font-medium hover:underline">{p.name}</span>
              </Link>
            </td>
            <td className={`${td} text-stone`}>{p.categoryId ? catName.get(p.categoryId) : "—"}</td>
            <td className={td}>{p.salePrice != null ? <><span className="text-red-700">{money(p.salePrice)}</span> <span className="text-xs text-stone line-through">{money(p.price)}</span></> : money(p.price)}</td>
            <td className={td}><Badge tone={p.stock <= 0 ? "red" : p.stock <= p.lowStockThreshold ? "amber" : "green"}>{p.stock <= 0 ? "Out of stock" : `${p.stock} in stock`}</Badge></td>
            <td className={td}><QuickToggle url={`/api/admin/products/${p.id}`} field="visible" value={p.visible} label="" disabled={!editable} /></td>
            <td className={td}><QuickToggle url={`/api/admin/products/${p.id}`} field="featured" value={p.featured} label="" disabled={!editable} /></td>
          </tr>
        ))}
        {rows.length === 0 && <tr><td colSpan={6} className="py-14 text-center text-stone">No products match.</td></tr>}
      </Table>
      <Pager page={page} pages={Math.ceil(n / PER)} />
    </div>
  );
}
