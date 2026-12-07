"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { StoreSettings } from "@/lib/settings";
import { Badge, Btn, Card, Field, input, Toggle, useApi } from "./ui";

type Env = { stripe: boolean; paypal: boolean; cloudinary: boolean; smtp: boolean };

/** datetime-local value (local time) <-> ISO string */
const toLocal = (iso: string) => { if (!iso) return ""; const d = new Date(iso); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };

export function SettingsForm({ initial, env }: { initial: StoreSettings; env: Env }) {
  const { call, busy } = useApi();
  const [s, setS] = useState(initial);
  const up = <K extends keyof StoreSettings>(k: K, patch: Partial<StoreSettings[K]>) => setS(x => ({ ...x, [k]: { ...x[k], ...patch } }));
  const num = (v: string) => Math.max(0, Math.round(Number(v) || 0));
  const save = (e: React.FormEvent) => { e.preventDefault(); call("/api/admin/settings", "PUT", s, "Settings saved, live on the store"); };
  const keyNote = (ok: boolean, vars: string) => ok ? <Badge tone="green">Keys connected</Badge> : <span className="text-xs text-amber-700">Needs {vars} in the server environment</span>;

  return (
    <form onSubmit={save} className="flex flex-col gap-6">
      <Card title="Store details">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Store name"><input required value={s.store.name} onChange={e => up("store", { name: e.target.value })} className={input} /></Field>
          <Field label="Tagline"><input value={s.store.tagline} onChange={e => up("store", { tagline: e.target.value })} className={input} /></Field>
          <Field label="Phone (shown on the site)"><input value={s.store.phone} onChange={e => up("store", { phone: e.target.value })} className={input} /></Field>
          <Field label="WhatsApp number" hint="Digits only with country code, e.g. 923269800032"><input required value={s.store.whatsapp} onChange={e => up("store", { whatsapp: e.target.value.replace(/\D/g, "") })} className={input} /></Field>
          <Field label="Email"><input type="email" value={s.store.email} onChange={e => up("store", { email: e.target.value })} className={input} /></Field>
          <Field label="Currency symbol"><input required value={s.store.currency} onChange={e => up("store", { currency: e.target.value })} className={input} /></Field>
          <Field label="Address" className="md:col-span-2"><input value={s.store.address} onChange={e => up("store", { address: e.target.value })} className={input} /></Field>
          <Field label="Instagram handle"><input value={s.store.instagram} placeholder="karancollection" onChange={e => up("store", { instagram: e.target.value })} className={input} /></Field>
          <Field label="TikTok handle"><input value={s.store.tiktok} onChange={e => up("store", { tiktok: e.target.value })} className={input} /></Field>
          <Field label="Facebook page URL" className="md:col-span-2"><input value={s.store.facebook} onChange={e => up("store", { facebook: e.target.value })} className={input} /></Field>
          <Field label="Announcement bar" hint="Scrolling message near the top of the homepage. Empty to hide." className="md:col-span-2"><input value={s.store.announcement} onChange={e => up("store", { announcement: e.target.value })} className={input} /></Field>
        </div>
      </Card>

      <Card title="Shipping & delivery">
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Standard shipping (Rs.)"><input type="number" min={0} value={s.shipping.flatRate} onChange={e => up("shipping", { flatRate: num(e.target.value) })} className={input} /></Field>
          <Field label="Free shipping over (Rs.)" hint="0 = never free"><input type="number" min={0} value={s.shipping.freeOver} onChange={e => up("shipping", { freeOver: num(e.target.value) })} className={input} /></Field>
          <Field label="Delivery time"><input value={s.shipping.deliveryTime} onChange={e => up("shipping", { deliveryTime: e.target.value })} className={input} /></Field>
        </div>
        <div className="mt-6">
          <p className="mb-1 text-sm font-medium">Delivery areas</p>
          <p className="mb-3 text-xs text-stone">Optional city-specific charges. A customer whose city matches one of these pays that fee instead of the standard rate.</p>
          <div className="flex flex-col gap-2">
            {s.shipping.areas.map((a, i) => (
              <div key={i} className="grid grid-cols-[1fr_160px_auto] gap-2">
                <input value={a.name} placeholder="City" onChange={e => up("shipping", { areas: s.shipping.areas.map((x, k) => k === i ? { ...x, name: e.target.value } : x) })} className={input} />
                <input type="number" min={0} value={a.fee} onChange={e => up("shipping", { areas: s.shipping.areas.map((x, k) => k === i ? { ...x, fee: num(e.target.value) } : x) })} className={input} aria-label="Fee" />
                <Btn type="button" tone="ghost" small onClick={() => up("shipping", { areas: s.shipping.areas.filter((_, k) => k !== i) })} aria-label="Remove area"><Trash2 size={15} /></Btn>
              </div>
            ))}
            <Btn type="button" tone="light" small className="w-fit" onClick={() => up("shipping", { areas: [...s.shipping.areas, { name: "", fee: s.shipping.flatRate }] })}><Plus size={14} />Add area</Btn>
          </div>
          <div className="mt-4"><Toggle checked={s.shipping.restrictToAreas} onChange={v => up("shipping", { restrictToAreas: v })} label="Only deliver to the areas listed above" /></div>
        </div>
      </Card>

      <Card title="Payment methods">
        <div className="flex flex-col divide-y divide-black/5">
          <div className="flex flex-wrap items-center justify-between gap-3 py-3"><Toggle checked={s.payments.cod} onChange={v => up("payments", { cod: v })} label="Cash on Delivery" /></div>
          <div className="py-3">
            <Toggle checked={s.payments.bank} onChange={v => up("payments", { bank: v })} label="Bank transfer / JazzCash / Easypaisa" />
            {s.payments.bank && <Field label="Account details shown to the customer" className="mt-3"><textarea rows={4} value={s.payments.bankDetails} placeholder={"Bank: ...\nAccount title: ...\nIBAN: ...\nJazzCash / Easypaisa: 03xx-xxxxxxx"} onChange={e => up("payments", { bankDetails: e.target.value })} className={input} /></Field>}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 py-3"><Toggle checked={s.payments.stripe} onChange={v => up("payments", { stripe: v })} label="Card payments (Stripe)" />{keyNote(env.stripe, "STRIPE_SECRET_KEY")}</div>
          <div className="flex flex-wrap items-center justify-between gap-3 py-3"><Toggle checked={s.payments.paypal} onChange={v => up("payments", { paypal: v })} label="PayPal" />{keyNote(env.paypal, "PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET")}</div>
        </div>
      </Card>

      <Card title="Flash sale">
        <div className="grid items-end gap-4 md:grid-cols-3">
          <Toggle checked={s.flashSale.enabled} onChange={v => up("flashSale", { enabled: v })} label="Show the flash sale section" />
          <Field label="Title"><input value={s.flashSale.title} onChange={e => up("flashSale", { title: e.target.value })} className={input} /></Field>
          <Field label="Ends at" hint="Shows a countdown. Empty = no countdown"><input type="datetime-local" value={toLocal(s.flashSale.endsAt)} onChange={e => up("flashSale", { endsAt: e.target.value ? new Date(e.target.value).toISOString() : "" })} className={input} /></Field>
        </div>
        <p className="mt-3 text-xs text-stone">The section lists products that have a sale price.</p>
      </Card>

      <Card title="Brand story">
        <div className="grid gap-4">
          <Field label="Title"><input value={s.story.title} onChange={e => up("story", { title: e.target.value })} className={input} /></Field>
          <Field label="Text"><textarea rows={4} value={s.story.body} onChange={e => up("story", { body: e.target.value })} className={input} /></Field>
        </div>
      </Card>

      <Card title="Policies">
        <div className="grid gap-4">
          <Field label="Shipping policy"><textarea rows={4} value={s.policies.shipping} onChange={e => up("policies", { shipping: e.target.value })} className={input} /></Field>
          <Field label="Returns & exchanges"><textarea rows={4} value={s.policies.returns} onChange={e => up("policies", { returns: e.target.value })} className={input} /></Field>
          <Field label="Size guide"><textarea rows={4} value={s.policies.sizeGuide} onChange={e => up("policies", { sizeGuide: e.target.value })} className={input} /></Field>
        </div>
      </Card>

      <Card title="Integrations">
        <ul className="flex flex-col gap-2 text-sm">
          <li className="flex justify-between"><span>Cloudinary image hosting</span>{env.cloudinary ? <Badge tone="green">Connected</Badge> : <span className="text-xs text-stone">Off: uploads are stored on the server (set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET)</span>}</li>
          <li className="flex justify-between"><span>Email (password reset, order alerts)</span>{env.smtp ? <Badge tone="green">Connected</Badge> : <span className="text-xs text-stone">Off: set SMTP_HOST, SMTP_USER, SMTP_PASS</span>}</li>
        </ul>
      </Card>

      <div className="sticky bottom-4 flex justify-end rounded-2xl border border-black/[0.06] bg-white/90 p-3 backdrop-blur">
        <Btn disabled={busy}>{busy ? "Saving..." : "Save settings"}</Btn>
      </div>
    </form>
  );
}
