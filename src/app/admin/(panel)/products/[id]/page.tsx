import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { ExternalLink } from "lucide-react";
import { getDb, schema } from "@/db";
import { requirePage } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { formatDate } from "@/lib/format";
import { Card, PageHeader } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await requirePage("products.view");
  const id = Number((await params).id);
  const db = await getDb();
  const product = await db.query.products.findFirst({ where: eq(schema.products.id, id) });
  if (!product) notFound();
  const cats = await db.select({ id: schema.categories.id, name: schema.categories.name }).from(schema.categories).orderBy(asc(schema.categories.sortOrder));
  const history = await db.select().from(schema.inventoryLogs).where(eq(schema.inventoryLogs.productId, id)).orderBy(desc(schema.inventoryLogs.createdAt)).limit(15);
  return (
    <div>
      <PageHeader title={product.name} subtitle={`Last updated ${formatDate(product.updatedAt, true)}`}
        actions={<Link href={`/product/${product.slug}`} target="_blank" className="inline-flex h-10 items-center gap-2 rounded-xl border border-black/10 bg-white px-4 text-sm hover:border-black/30"><ExternalLink size={15} />View on store</Link>} />
      {can(user.role, "products.edit")
        ? <ProductForm product={product} categories={cats} canDelete={can(user.role, "products.delete")} />
        : <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">Your role can view products but not edit them.</p>}
      <Card className="mt-6" title="Inventory history">
        {history.length === 0 ? <p className="text-sm text-stone">No stock changes yet.</p> : (
          <ul className="divide-y divide-black/5 text-sm">
            {history.map(h => (
              <li key={h.id} className="grid grid-cols-[140px_70px_1fr_auto] gap-3 py-2">
                <span className="text-stone">{formatDate(h.createdAt, true)}</span>
                <span className={h.change >= 0 ? "text-emerald-700" : "text-red-700"}>{h.change > 0 ? `+${h.change}` : h.change}</span>
                <span className="capitalize">{h.reason}{h.userName && <span className="text-stone"> · {h.userName}</span>}</span>
                <span className="text-stone">→ {h.stockAfter}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
