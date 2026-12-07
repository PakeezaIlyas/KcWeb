import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requirePage } from "@/lib/auth";
import { formatDate, money, PAYMENT_LABEL, STATUS_LABEL, waLink } from "@/lib/format";
import { Badge, Card, PageHeader, STATUS_TONE } from "@/components/admin/ui";
import { OrderControls } from "@/components/admin/OrderControls";
import { PrintButton } from "@/components/admin/PrintButton";
import { Img } from "@/components/ui/Img";

export const dynamic = "force-dynamic";

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  await requirePage("orders.view");
  const db = await getDb();
  const o = await db.query.orders.findFirst({ where: eq(schema.orders.id, Number((await params).id)) });
  if (!o) notFound();
  const phoneIntl = o.phone.replace(/\D/g, "").replace(/^0/, "92");
  return (
    <div>
      <PageHeader title={`Order ${o.number}`} subtitle={<span className="flex flex-wrap items-center gap-2">Placed {formatDate(o.createdAt, true)} <Badge tone={STATUS_TONE[o.status]}>{STATUS_LABEL[o.status]}</Badge></span>}
        actions={<><a href={waLink(phoneIntl, `Assalam o Alaikum ${o.customerName}! About your Karan Collection order ${o.number}:`)} target="_blank" className="inline-flex h-10 items-center rounded-xl bg-[#25d366] px-4 text-sm font-medium text-white">WhatsApp customer</a><PrintButton /></>} />
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-6">
          <Card title="Items">
            <ul className="divide-y divide-black/5">
              {o.items.map((i, k) => (
                <li key={k} className="grid grid-cols-[56px_1fr_auto] items-center gap-4 py-3 text-sm">
                  <span className="relative aspect-[4/5] overflow-hidden rounded-lg bg-beige"><Img src={i.image} alt="" fill sizes="56px" className="object-cover" /></span>
                  <span><Link href={`/admin/products/${i.productId}`} className="font-medium hover:underline">{i.name}</Link>
                    <span className="block text-stone">{[i.size && `Size: ${i.size}`, i.color && `Colour: ${i.color}`, `Qty: ${i.quantity}`, `${money(i.unitPrice)} each`].filter(Boolean).join(" · ")}</span></span>
                  <span className="font-medium">{money(i.unitPrice * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-3 flex flex-col gap-1.5 border-t border-black/5 pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-stone">Subtotal</dt><dd>{money(o.subtotal)}</dd></div>
              {o.discount > 0 && <div className="flex justify-between"><dt className="text-stone">Discount {o.couponCode && `(${o.couponCode})`}</dt><dd>-{money(o.discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-stone">Shipping</dt><dd>{o.shipping ? money(o.shipping) : "Free"}</dd></div>
              <div className="flex justify-between text-base font-semibold"><dt>Total</dt><dd>{money(o.total)}</dd></div>
            </dl>
          </Card>
          <Card title="History">
            <ol className="relative ml-2 border-l border-black/10">
              {[...o.history].reverse().map((h, k) => (
                <li key={k} className="mb-4 ml-5 text-sm last:mb-0">
                  <span className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full bg-gold" />
                  <p><b>{STATUS_LABEL[h.status] || h.status}</b> <span className="text-stone">· {formatDate(h.at, true)}{h.by && ` · ${h.by}`}</span></p>
                  {h.note && <p className="text-stone">{h.note}</p>}
                </li>
              ))}
            </ol>
          </Card>
        </div>
        <div className="flex flex-col gap-6">
          <OrderControls id={o.id} status={o.status} paymentStatus={o.paymentStatus} />
          <Card title="Customer">
            <dl className="flex flex-col gap-3 text-sm">
              <div><dt className="text-xs text-stone">Name</dt><dd>{o.customerId ? <Link href={`/admin/customers/${o.customerId}`} className="hover:underline">{o.customerName}</Link> : o.customerName}</dd></div>
              <div><dt className="text-xs text-stone">Phone</dt><dd><a href={`tel:${o.phone}`} className="hover:underline">{o.phone}</a></dd></div>
              <div><dt className="text-xs text-stone">Email</dt><dd>{o.email || "—"}</dd></div>
              <div><dt className="text-xs text-stone">Address</dt><dd>{o.address}, {o.city}</dd></div>
              {o.notes && <div><dt className="text-xs text-stone">Customer notes</dt><dd>{o.notes}</dd></div>}
              <div><dt className="text-xs text-stone">Payment method</dt><dd>{PAYMENT_LABEL[o.paymentMethod]}{o.paymentRef && <span className="block text-xs text-stone">Ref: {o.paymentRef}</span>}</dd></div>
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}
