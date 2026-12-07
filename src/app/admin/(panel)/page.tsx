import Link from "next/link";
import { eq } from "drizzle-orm";
import { AlertTriangle, ArrowUpRight, CheckCircle2, CircleDollarSign, Clock, Package, ShoppingCart, TrendingUp, XCircle, CalendarDays, Eye } from "lucide-react";
import { getDb, schema } from "@/db";
import { requirePage } from "@/lib/auth";
import { dashboardStats } from "@/lib/stats";
import { getSettings, paymentAvailability } from "@/lib/settings";
import { formatDate, money, STATUS_LABEL } from "@/lib/format";
import { SalesChart, VisitorsChart } from "@/components/admin/Charts";
import { Badge, Card, PageHeader, STATUS_TONE } from "@/components/admin/ui";
import { Img } from "@/components/ui/Img";

export const dynamic = "force-dynamic";

function Stat({ label, value, icon: Icon, tone = "ink", href }: { label: string; value: string | number; icon: typeof Package; tone?: "ink" | "gold" | "amber" | "green" | "red"; href?: string }) {
  const tones = { ink: "bg-ink text-white", gold: "bg-gold text-ink", amber: "bg-amber-100 text-amber-700", green: "bg-emerald-100 text-emerald-700", red: "bg-red-100 text-red-700" };
  const body = (
    <div className="group flex h-full items-center gap-4 rounded-2xl border border-black/[0.06] bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-soft">
      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${tones[tone]}`}><Icon size={20} strokeWidth={1.7} /></span>
      <div className="min-w-0"><p className="text-xs text-stone">{label}</p><p className="truncate text-2xl font-semibold tracking-tight">{value}</p></div>
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const { user } = await requirePage("dashboard");
  const { denied } = await searchParams;
  const [s, settings, db] = await Promise.all([dashboardStats(), getSettings(), getDb()]);
  const setup = await db.query.settings.findFirst({ where: eq(schema.settings.key, "setup") });
  const pay = paymentAvailability(settings);
  const sampleLeft = ((setup?.value as { samplePriceIds?: number[] } | undefined)?.samplePriceIds ?? []).length;
  const checklist = [
    { done: sampleLeft === 0, label: sampleLeft ? `Set real prices: ${sampleLeft} product${sampleLeft > 1 ? "s" : ""} still use sample prices` : "Set real prices on your products", href: "/admin/products" },
    { done: !!process.env.ADMIN_PASSWORD || user.email !== "admin@karancollection.local", label: "Use your own admin email and password", href: "/admin/account" },
    { done: pay.stripe || pay.paypal || pay.bank, label: "Turn on an online or bank payment method (optional)", href: "/admin/settings" },
    { done: !!process.env.CLOUDINARY_CLOUD_NAME, label: "Connect Cloudinary for image hosting (optional)", href: "/admin/settings" },
    { done: !!settings.store.instagram, label: "Add your Instagram handle", href: "/admin/settings" },
  ];
  const todo = checklist.filter(c => !c.done);
  const t = s.totals;

  return (
    <div>
      <PageHeader title={`Welcome back, ${user.name.split(" ")[0]}`} subtitle={new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} />
      {denied && <p className="mb-6 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-amber-600/20">Your role does not have access to that page.</p>}

      {todo.length > 0 && (
        <Card className="mb-6 border-gold/40 bg-gradient-to-r from-gold/[0.08] to-transparent" title="Finish setting up your store">
          <ul className="grid gap-2 sm:grid-cols-2">
            {checklist.map(c => (
              <li key={c.label}>
                <Link href={c.href} className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-white">
                  {c.done ? <CheckCircle2 size={18} className="text-emerald-600" /> : <span className="h-[18px] w-[18px] rounded-full border-2 border-gold" />}
                  <span className={c.done ? "text-stone line-through" : ""}>{c.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total sales" value={money(t.sales)} icon={CircleDollarSign} tone="gold" href="/admin/reports" />
        <Stat label="Total orders" value={t.orders} icon={ShoppingCart} href="/admin/orders" />
        <Stat label="Today's revenue" value={money(t.today)} icon={TrendingUp} tone="green" />
        <Stat label="This month's revenue" value={money(t.month)} icon={CalendarDays} tone="green" />
        <Stat label="Pending orders" value={t.pending} icon={Clock} tone="amber" href="/admin/orders?status=pending" />
        <Stat label="Completed orders" value={t.completed} icon={CheckCircle2} tone="green" href="/admin/orders?status=delivered" />
        <Stat label="Cancelled / refunded" value={t.cancelled} icon={XCircle} tone="red" href="/admin/orders?status=cancelled" />
        <Stat label="Products (live / total)" value={`${s.products.visible} / ${s.products.total}`} icon={Package} href="/admin/products" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card title="Sales, last 30 days" action={<span className="text-xs text-stone">Cancelled and refunded orders excluded</span>}>
          <SalesChart data={s.sales} />
        </Card>
        <Card title={<span className="flex items-center gap-2"><AlertTriangle size={16} className="text-amber-600" />Low stock alerts</span>} action={<Link href="/admin/inventory" className="text-xs text-gold-dark hover:underline">Inventory</Link>}>
          {s.lowStock.length === 0 ? <p className="text-sm text-stone">All products are well stocked.</p> : (
            <ul className="divide-y divide-black/5">
              {s.lowStock.map(p => (
                <li key={p.id}>
                  <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3 py-2.5 hover:opacity-80">
                    <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-beige"><Img src={p.image} alt="" fill sizes="40px" className="object-cover" /></span>
                    <span className="flex-1 truncate text-sm">{p.name}</span>
                    <Badge tone={p.stock <= 0 ? "red" : "amber"}>{p.stock <= 0 ? "Out of stock" : `${p.stock} left`}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_1.6fr]">
        <Card title={<span className="flex items-center gap-2"><Eye size={16} />Visitor analytics</span>}>
          <div className="mb-4 grid grid-cols-3 gap-3 text-center">
            {[["Today", s.visitorTotals.today], ["30-day visitors", s.visitorTotals.month], ["30-day views", s.visitorTotals.views]].map(([l, v]) => (
              <div key={l as string} className="rounded-xl bg-[#f6f3ee] py-3"><p className="text-xl font-semibold">{v}</p><p className="text-[11px] text-stone">{l}</p></div>
            ))}
          </div>
          <VisitorsChart data={s.visitors} />
          {s.topPages.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 text-xs font-medium text-stone">Most viewed products</p>
              {s.topPages.map(p => <p key={p.path} className="flex justify-between py-1 text-sm"><span className="truncate">{p.path.replace("/product/", "")}</span><span className="text-stone">{p.n}</span></p>)}
            </div>
          )}
        </Card>
        <Card title="Recent orders" action={<Link href="/admin/orders" className="flex items-center gap-1 text-xs text-gold-dark hover:underline">All orders<ArrowUpRight size={13} /></Link>}>
          {s.recentOrders.length === 0 ? <p className="text-sm text-stone">No orders yet. They will appear here as soon as customers check out.</p> : (
            <div className="divide-y divide-black/5">
              {s.recentOrders.map(o => (
                <Link key={o.id} href={`/admin/orders/${o.id}`} className="grid grid-cols-[1fr_auto_auto] items-center gap-4 py-3 text-sm hover:opacity-80">
                  <span><span className="font-medium">{o.number}</span><span className="block text-xs text-stone">{o.customerName} · {formatDate(o.createdAt, true)}</span></span>
                  <Badge tone={STATUS_TONE[o.status]}>{STATUS_LABEL[o.status]}</Badge>
                  <span className="w-24 text-right font-medium">{money(o.total)}</span>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
