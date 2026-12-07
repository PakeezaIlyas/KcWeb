import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requirePage } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { Badge, Empty, PageHeader } from "@/components/admin/ui";
import { Tabs } from "@/components/admin/Filters";
import { ReviewActions } from "@/components/admin/ReviewActions";
import { Stars } from "@/components/ui/Stars";

export const dynamic = "force-dynamic";
type Status = "pending" | "approved" | "hidden";

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requirePage("marketing.edit");
  const status = ((await searchParams).status || "pending") as Status;
  const db = await getDb();
  const counts = await db.select({ s: schema.reviews.status, n: sql<number>`count(*)::int` }).from(schema.reviews).groupBy(schema.reviews.status);
  const n = (s: string) => counts.find(c => c.s === s)?.n ?? 0;
  const rows = await db.select({ r: schema.reviews, product: schema.products.name, productId: schema.products.id }).from(schema.reviews)
    .innerJoin(schema.products, eq(schema.products.id, schema.reviews.productId))
    .where(eq(schema.reviews.status, status)).orderBy(desc(schema.reviews.createdAt)).limit(100);
  return (
    <div>
      <PageHeader title="Reviews" subtitle="New reviews stay hidden until you approve them." />
      <div className="mb-5"><Tabs param="status" options={[{ value: "", label: "Pending", count: n("pending") }, { value: "approved", label: "Approved", count: n("approved") }, { value: "hidden", label: "Hidden", count: n("hidden") }]} /></div>
      {rows.length === 0 ? <Empty>No {status} reviews.</Empty> : (
        <div className="grid gap-4 lg:grid-cols-2">
          {rows.map(({ r, product, productId }) => (
            <div key={r.id} className="flex flex-col gap-3 rounded-2xl border border-black/[0.06] bg-white p-5">
              <div className="flex items-center justify-between gap-3"><Stars value={r.rating} /><Badge tone={r.status === "approved" ? "green" : r.status === "pending" ? "amber" : "gray"}>{r.status}</Badge></div>
              {r.title && <p className="font-semibold">{r.title}</p>}
              <p className="text-sm text-ink-soft">{r.body}</p>
              <p className="text-xs text-stone">{r.name} · {formatDate(r.createdAt, true)} · on <Link href={`/admin/products/${productId}`} className="underline">{product}</Link></p>
              <ReviewActions id={r.id} status={r.status} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
