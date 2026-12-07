import { asc } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requirePage } from "@/lib/auth";
import { PageHeader } from "@/components/admin/ui";
import { BannerManager } from "@/components/admin/BannerManager";

export const dynamic = "force-dynamic";

export default async function BannersPage() {
  await requirePage("marketing.edit");
  const db = await getDb();
  const rows = await db.select().from(schema.banners).orderBy(asc(schema.banners.sortOrder), asc(schema.banners.id));
  return (<div><PageHeader title="Banners" subtitle="Homepage slider, promotions and Instagram images. Changes are live immediately." /><BannerManager banners={rows} /></div>);
}
