import { desc } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requirePage } from "@/lib/auth";
import { PageHeader } from "@/components/admin/ui";
import { CouponManager } from "@/components/admin/CouponManager";

export const dynamic = "force-dynamic";

export default async function CouponsPage() {
  await requirePage("marketing.edit");
  const db = await getDb();
  const rows = await db.select().from(schema.coupons).orderBy(desc(schema.coupons.createdAt));
  return (
    <div>
      <PageHeader title="Coupons" subtitle="Discount codes customers can enter at checkout." />
      <CouponManager coupons={rows.map(({ createdAt: _c, ...c }) => ({ ...c, expiresAt: c.expiresAt?.toISOString() ?? null }))} />
    </div>
  );
}
