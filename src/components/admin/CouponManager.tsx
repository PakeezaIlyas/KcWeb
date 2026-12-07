"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import type { Coupon } from "@/db/schema";
import { formatDate, money } from "@/lib/format";
import { Badge, Btn, ConfirmBtn, Empty, Field, input, Modal, Toggle, useApi } from "./ui";
import { Table, td } from "./Table";

type Draft = { code: string; type: "percent" | "fixed"; value: string; minOrder: string; expiresAt: string; usageLimit: string; active: boolean };
const blank: Draft = { code: "", type: "percent", value: "10", minOrder: "0", expiresAt: "", usageLimit: "", active: true };

export function CouponManager({ coupons }: { coupons: (Omit<Coupon, "expiresAt" | "createdAt"> & { expiresAt: string | null })[] }) {
  const { call, busy } = useApi();
  const [edit, setEdit] = useState<{ id?: number; d: Draft } | null>(null);
  const set = (k: keyof Draft, v: string | boolean) => setEdit(e => e && { ...e, d: { ...e.d, [k]: v } });
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!edit) return;
    const d = edit.d;
    const payload = { code: d.code, type: d.type, value: Number(d.value), minOrder: Number(d.minOrder) || 0, expiresAt: d.expiresAt ? new Date(`${d.expiresAt}T23:59:59`).toISOString() : null, usageLimit: d.usageLimit ? Number(d.usageLimit) : null, active: d.active };
    const ok = edit.id ? await call(`/api/admin/coupons/${edit.id}`, "PATCH", payload, "Coupon saved") : await call("/api/admin/coupons", "POST", payload, "Coupon created");
    if (ok) setEdit(null);
  };
  const status = (c: (typeof coupons)[number]) =>
    !c.active ? <Badge>Off</Badge> : c.expiresAt && new Date(c.expiresAt) < new Date() ? <Badge tone="red">Expired</Badge> : c.usageLimit != null && c.usedCount >= c.usageLimit ? <Badge tone="amber">Used up</Badge> : <Badge tone="green">Active</Badge>;

  return (
    <>
      <div className="mb-5 flex justify-end"><Btn onClick={() => setEdit({ d: blank })}><Plus size={16} />Create coupon</Btn></div>
      {coupons.length === 0 ? <Empty>No coupons yet. Create one to offer a discount code at checkout.</Empty> : (
        <Table head={["Code", "Discount", "Min. order", "Expires", "Usage", "Status", ""]}>
          {coupons.map(c => (
            <tr key={c.id}>
              <td className={`${td} font-mono font-semibold`}>{c.code}</td>
              <td className={td}>{c.type === "percent" ? `${c.value}% off` : `${money(c.value)} off`}</td>
              <td className={td}>{c.minOrder ? money(c.minOrder) : "—"}</td>
              <td className={td}>{c.expiresAt ? formatDate(c.expiresAt) : "Never"}</td>
              <td className={td}>{c.usedCount}{c.usageLimit != null && ` / ${c.usageLimit}`}</td>
              <td className={td}>{status(c)}</td>
              <td className={`${td} text-right`}>
                <div className="flex justify-end gap-1">
                  <Btn small tone="light" onClick={() => setEdit({ id: c.id, d: { code: c.code, type: c.type, value: String(c.value), minOrder: String(c.minOrder), expiresAt: c.expiresAt ? c.expiresAt.slice(0, 10) : "", usageLimit: c.usageLimit != null ? String(c.usageLimit) : "", active: c.active } })}>Edit</Btn>
                  <ConfirmBtn small tone="ghost" className="text-red-600" message={`Delete coupon ${c.code}?`} onConfirm={() => call(`/api/admin/coupons/${c.id}`, "DELETE", undefined, "Coupon deleted")}>Delete</ConfirmBtn>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Edit coupon" : "Create coupon"}>
        {edit && (
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <Field label="Code" className="sm:col-span-2"><input required value={edit.d.code} onChange={e => set("code", e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ""))} maxLength={30} className={`${input} font-mono uppercase`} placeholder="WELCOME10" /></Field>
            <Field label="Type"><select value={edit.d.type} onChange={e => set("type", e.target.value)} className={input}><option value="percent">Percentage</option><option value="fixed">Fixed amount (Rs.)</option></select></Field>
            <Field label={edit.d.type === "percent" ? "Percent off" : "Amount off (Rs.)"}><input required type="number" min={1} max={edit.d.type === "percent" ? 100 : undefined} value={edit.d.value} onChange={e => set("value", e.target.value)} className={input} /></Field>
            <Field label="Minimum order (Rs.)"><input type="number" min={0} value={edit.d.minOrder} onChange={e => set("minOrder", e.target.value)} className={input} /></Field>
            <Field label="Usage limit" hint="Empty = unlimited"><input type="number" min={1} value={edit.d.usageLimit} onChange={e => set("usageLimit", e.target.value)} className={input} /></Field>
            <Field label="Expiry date" hint="Empty = never expires"><input type="date" value={edit.d.expiresAt} onChange={e => set("expiresAt", e.target.value)} className={input} /></Field>
            <div className="flex items-end pb-2"><Toggle checked={edit.d.active} onChange={v => set("active", v)} label="Active" /></div>
            <div className="sm:col-span-2"><Btn className="w-full" disabled={busy}>{busy ? "Saving..." : "Save coupon"}</Btn></div>
          </form>
        )}
      </Modal>
    </>
  );
}
