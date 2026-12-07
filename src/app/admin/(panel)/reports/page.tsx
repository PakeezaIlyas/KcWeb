import { requirePage } from "@/lib/auth";
import { buildReport } from "@/lib/reports";
import { STORE_TZ } from "@/lib/stats";
import { money } from "@/lib/format";
import { Card, PageHeader } from "@/components/admin/ui";
import { Table, td } from "@/components/admin/Table";
import { DateRange } from "@/components/admin/DateRange";
import { ReportExports } from "@/components/admin/ReportExports";
import { SalesChart } from "@/components/admin/Charts";
import { RangePresets } from "@/components/admin/RangePresets";

export const dynamic = "force-dynamic";
const valid = (s?: string) => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s));

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ from?: string; to?: string }> }) {
  await requirePage("reports.view");
  const sp = await searchParams;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: STORE_TZ }).format(new Date());
  const to = valid(sp.to) ? sp.to! : today;
  const from = valid(sp.from) ? sp.from! : `${today.slice(0, 8)}01`;
  const r = await buildReport(from <= to ? from : to, from <= to ? to : from);
  const s = r.summary;
  const chart = r.daily.map(d => ({ day: d.day.slice(5).replace("-", "/"), revenue: d.revenue, orders: d.orders }));

  return (
    <div>
      <PageHeader title="Reports" subtitle={`${r.from} to ${r.to}. Revenue excludes cancelled and refunded orders.`} actions={<ReportExports report={r} />} />
      <div className="mb-6 flex flex-wrap items-center gap-3"><RangePresets today={today} /><DateRange /></div>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[["Revenue", money(s.revenue)], ["Orders", `${s.liveOrders}${s.cancelled ? ` (+${s.cancelled} cancelled)` : ""}`], ["Average order", money(s.averageOrder)], ["Units sold", s.units],
          ["Discounts given", money(s.discounts)], ["Shipping charged", money(s.shipping)], ["New customers", s.newCustomers], ["Paying customers", r.customers.length]].map(([l, v]) => (
          <div key={l as string} className="rounded-2xl border border-black/[0.06] bg-white p-5"><p className="text-xs text-stone">{l}</p><p className="mt-1 text-xl font-semibold">{v}</p></div>
        ))}
      </div>
      <Card title="Sales report" className="mb-6">{chart.length ? <SalesChart data={chart} /> : <p className="text-sm text-stone">No orders in this period.</p>}</Card>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Revenue by product">
          {r.products.length === 0 ? <p className="text-sm text-stone">No sales.</p> : <Table head={["Product", "Units", "Revenue"]}>{r.products.slice(0, 15).map(p => <tr key={p.name}><td className={td}>{p.name}</td><td className={td}>{p.units}</td><td className={`${td} font-medium`}>{money(p.revenue)}</td></tr>)}</Table>}
        </Card>
        <Card title="Customer report">
          {r.customers.length === 0 ? <p className="text-sm text-stone">No customers in this period.</p> : <Table head={["Customer", "Orders", "Spent"]}>{r.customers.slice(0, 15).map(c => <tr key={c.phone}><td className={td}>{c.name}<span className="block text-xs text-stone">{c.phone} · {c.city}</span></td><td className={td}>{c.orders}</td><td className={`${td} font-medium`}>{money(c.spent)}</td></tr>)}</Table>}
        </Card>
        <Card title="Order report by status">
          {r.byStatus.length === 0 ? <p className="text-sm text-stone">No orders.</p> : <Table head={["Status", "Orders"]}>{r.byStatus.map(x => <tr key={x.status}><td className={td}>{x.status}</td><td className={td}>{x.orders}</td></tr>)}</Table>}
        </Card>
        <Card title="Revenue by payment method">
          {r.byPayment.length === 0 ? <p className="text-sm text-stone">No sales.</p> : <Table head={["Method", "Orders", "Revenue"]}>{r.byPayment.map(x => <tr key={x.method}><td className={td}>{x.method}</td><td className={td}>{x.orders}</td><td className={`${td} font-medium`}>{money(x.revenue)}</td></tr>)}</Table>}
        </Card>
      </div>
    </div>
  );
}
