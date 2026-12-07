import { asc } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requirePage } from "@/lib/auth";
import { PageHeader } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function NewProduct() {
  await requirePage("products.edit");
  const db = await getDb();
  const cats = await db.select({ id: schema.categories.id, name: schema.categories.name }).from(schema.categories).orderBy(asc(schema.categories.sortOrder));
  return (<div><PageHeader title="Add product" /><ProductForm categories={cats} canDelete={false} /></div>);
}
