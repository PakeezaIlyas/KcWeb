import { requirePage } from "@/lib/auth";
import { getCategories } from "@/lib/catalog";
import { PageHeader } from "@/components/admin/ui";
import { CategoryManager } from "@/components/admin/CategoryManager";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  await requirePage("marketing.edit");
  const cats = await getCategories(true);
  return (<div><PageHeader title="Categories" subtitle="Shown in the menu, the homepage category grid and the shop filters." /><CategoryManager categories={cats} /></div>);
}
