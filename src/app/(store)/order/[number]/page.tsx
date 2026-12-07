import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { Check } from "lucide-react";
import clsx from "clsx";
import { getDb, schema } from "@/db";
import { getSettings } from "@/lib/settings";
import { formatDate, money, PAYMENT_LABEL, STATUS_LABEL, waLink } from "@/lib/format";
import { Img } from "@/components/ui/Img";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { OrderActions } from "@/components/order/OrderActions";
import { WhatsappIcon } from "@/components/ui/Social";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your order", robots: { index: false } };

const FLOW = ["pending", "confirmed", "processing", "packed", "shipped", "out_for_delivery", "delivered"] as const;

export default async function OrderPage({ params, searchParams }: { params: Promise<{ number: string }>; searchParams: Promise<{ t?: string; paid?: string; payment?: string }> }) {
  const { number } = await params;
  const { t, payment } = await searchParams;
  if (!t) notFound();
  const db = await getDb();
  const order = await db.query.orders.findFirst({ where: and(eq(schema.orders.number, number), eq(schema.orders.accessToken, t)) });
  if (!order) notFound();
  const settings = await getSettings();
  const step = FLOW.indexOf(order.status as (typeof FLOW)[number]);
  const closed = order.status === "cancelled" || order.status === "refunded";
  const online = order.paymentMethod === "stripe" || order.paymentMethod === "paypal";
  const canPay = online && order.paymentStatus === "unpaid" && !closed;
  const fresh = Date.now() - order.createdAt.getTime() < 15 * 60_000;

  return (
    <div className="pt-[84px]">
      <div className="container-lux py-14 md:py-20">
        <Reveal className="text-center">
          {fresh && !closed && (
            <span className="mx-auto mb-6 grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-gold-light to-gold-dark text-ink shadow-gold">
              <Check size={34} strokeWidth={1.6} />
            </span>
          )}
          <p className="eyebrow">Order {order.number}</p>
          <h1 className="mt-4 font-display text-4xl md:text-6xl">
            {closed ? `Order ${STATUS_LABEL[order.status].toLowerCase()}` : fresh ? `Thank you, ${order.customerName.split(" ")[0]}` : STATUS_LABEL[order.status]}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-stone">
            {payment === "cancelled" ? "Your payment was not completed. You can try again below or choose cash on delivery by contacting us." :
              closed ? "This order is closed. Contact us on WhatsApp if you have any questions." :
              order.paymentMethod === "bank" && order.paymentStatus === "unpaid" ? "Please complete the bank transfer and send the screenshot on WhatsApp so we can confirm your order." :
              "We have received your order and will confirm it by phone or WhatsApp. Keep this page to track your order."}
          </p>
        </Reveal>

        {!closed && (
          <Reveal className="mx-auto mt-14 max-w-4xl">
            <ol className="grid grid-cols-7 gap-1">
              {FLOW.map((s, i) => (
                <li key={s} className="flex flex-col items-center gap-3 text-center">
                  <span className={clsx("grid h-9 w-9 place-items-center rounded-full border text-xs transition", i <= step ? "border-gold bg-gold text-ink" : "border-line bg-white text-stone")}>
                    {i < step ? <Check size={15} /> : i + 1}
                  </span>
                  <span className={clsx("text-[10px] uppercase leading-tight tracking-[0.12em] max-sm:hidden", i <= step ? "text-ink" : "text-stone")}>{STATUS_LABEL[s]}</span>
                </li>
              ))}
            </ol>
            <div className="mx-[7%] -mt-[52px] mb-10 h-px bg-line max-sm:-mt-[18px]"><div className="h-px bg-gold transition-all" style={{ width: `${Math.max(0, step) / (FLOW.length - 1) * 100}%` }} /></div>
          </Reveal>
        )}

        <div className="mx-auto mt-16 grid max-w-5xl gap-8 lg:grid-cols-[1fr_360px]">
          <div className="rounded-[28px] bg-white p-7 shadow-soft">
            <h2 className="font-display text-2xl">Items</h2>
            <ul className="mt-5 divide-y divide-line">
              {order.items.map((i, k) => (
                <li key={k} className="grid grid-cols-[64px_1fr_auto] items-center gap-4 py-4">
                  <span className="relative aspect-[4/5] overflow-hidden rounded-lg bg-beige"><Img src={i.image} alt="" fill sizes="64px" className="object-cover" /></span>
                  <span className="text-sm"><Link href={`/product/${i.slug}`} className="font-medium hover:underline">{i.name}</Link><span className="block text-stone">{[i.size && `Size ${i.size}`, i.color, `Qty ${i.quantity}`].filter(Boolean).join(" · ")}</span></span>
                  <span className="text-sm">{money(i.unitPrice * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 flex flex-col gap-2 border-t border-line pt-5 text-sm">
              <div className="flex justify-between"><dt className="text-stone">Subtotal</dt><dd>{money(order.subtotal)}</dd></div>
              {order.discount > 0 && <div className="flex justify-between text-emerald-700"><dt>Discount {order.couponCode && `(${order.couponCode})`}</dt><dd>-{money(order.discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-stone">Shipping</dt><dd>{order.shipping ? money(order.shipping) : "Free"}</dd></div>
              <div className="flex justify-between pt-2 text-base"><dt>Total</dt><dd className="font-display text-2xl">{money(order.total)}</dd></div>
            </dl>
          </div>
          <div className="flex flex-col gap-6">
            <div className="rounded-[28px] bg-white p-7 text-sm shadow-soft">
              <h2 className="font-display text-2xl">Details</h2>
              <dl className="mt-5 flex flex-col gap-3">
                <div><dt className="label">Placed</dt><dd>{formatDate(order.createdAt, true)}</dd></div>
                <div><dt className="label">Deliver to</dt><dd>{order.customerName}<br />{order.address}, {order.city}<br />{order.phone}</dd></div>
                <div><dt className="label">Payment</dt><dd>{PAYMENT_LABEL[order.paymentMethod]} · <span className={order.paymentStatus === "paid" ? "text-emerald-700" : "text-stone"}>{order.paymentStatus}</span></dd></div>
              </dl>
              {order.paymentMethod === "bank" && order.paymentStatus === "unpaid" && settings.payments.bankDetails && (
                <p className="mt-5 whitespace-pre-line rounded-xl bg-beige p-4 text-stone">{settings.payments.bankDetails}</p>
              )}
            </div>
            <OrderActions number={order.number} token={order.accessToken} method={order.paymentMethod}
              canCancel={["pending", "confirmed"].includes(order.status)} canPay={canPay} />
            <ButtonLink href={waLink(settings.store.whatsapp, `Assalam o Alaikum! About my order ${order.number}.`)} target="_blank" variant="outline" className="w-full">
              <WhatsappIcon size={16} /> Message us about this order
            </ButtonLink>
          </div>
        </div>
      </div>
    </div>
  );
}
