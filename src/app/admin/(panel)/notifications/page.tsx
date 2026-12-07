import Link from "next/link";
import { desc } from "drizzle-orm";
import { AlertTriangle, ShoppingBag, Star, UserPlus, XCircle } from "lucide-react";
import { getDb, schema } from "@/db";
import { requirePage } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { Empty, PageHeader } from "@/components/admin/ui";
import { MarkAllRead } from "@/components/admin/MarkAllRead";

export const dynamic = "force-dynamic";
const ICON = { order: ShoppingBag, cancel: XCircle, stock: AlertTriangle, customer: UserPlus, review: Star };

export default async function NotificationsPage() {
  await requirePage("dashboard");
  const db = await getDb();
  const rows = await db.select().from(schema.notifications).orderBy(desc(schema.notifications.createdAt)).limit(200);
  return (
    <div>
      <PageHeader title="Notifications" subtitle="New orders, cancellations, low stock, new customers and reviews." actions={<MarkAllRead />} />
      {rows.length === 0 ? <Empty>No notifications yet.</Empty> : (
        <div className="divide-y divide-black/5 overflow-hidden rounded-2xl border border-black/[0.06] bg-white">
          {rows.map(n => {
            const Icon = ICON[n.type] ?? ShoppingBag;
            const inner = (
              <div className={`flex items-start gap-4 px-5 py-4 ${n.read ? "" : "bg-gold/[0.06]"}`}>
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${n.type === "cancel" || n.type === "stock" ? "bg-red-50 text-red-600" : "bg-gold/15 text-gold-dark"}`}><Icon size={17} /></span>
                <div className="min-w-0 flex-1"><p className="text-sm font-medium">{n.title}</p>{n.body && <p className="text-sm text-stone">{n.body}</p>}</div>
                <span className="shrink-0 text-xs text-stone">{formatDate(n.createdAt, true)}</span>
              </div>
            );
            return n.link ? <Link key={n.id} href={n.link} className="block hover:bg-black/[0.02]">{inner}</Link> : <div key={n.id}>{inner}</div>;
          })}
        </div>
      )}
    </div>
  );
}
