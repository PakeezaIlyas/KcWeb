"use client";

import { useState } from "react";
import { ORDER_STATUSES, type OrderStatus } from "@/db/schema";
import { STATUS_LABEL } from "@/lib/format";
import { Btn, Card, Field, input, useApi } from "./ui";

export function OrderControls({ id, status, paymentStatus }: { id: number; status: OrderStatus; paymentStatus: string }) {
  const { call, busy } = useApi();
  const [next, setNext] = useState<OrderStatus>(status);
  const [note, setNote] = useState("");
  const restock = (next === "cancelled" || next === "refunded") && status !== "cancelled" && status !== "refunded";
  return (
    <Card title="Update order">
      <div className="flex flex-col gap-4">
        <Field label="Status">
          <select value={next} onChange={e => setNext(e.target.value as OrderStatus)} className={input}>
            {ORDER_STATUSES.map(s => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
        </Field>
        <Field label="Note (optional, internal)"><input value={note} onChange={e => setNote(e.target.value)} maxLength={300} className={input} placeholder="e.g. Courier tracking number" /></Field>
        {restock && <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">Items will be returned to stock.</p>}
        <Btn disabled={busy || (next === status && !note)} onClick={async () => { if (await call(`/api/admin/orders/${id}`, "PATCH", { status: next, note: note || undefined }, "Order updated")) setNote(""); }}>
          {busy ? "Saving..." : "Save status"}
        </Btn>
        <div className="flex items-center justify-between border-t border-black/5 pt-4 text-sm">
          <span>Payment: <b className="capitalize">{paymentStatus}</b></span>
          <div className="flex gap-2">
            {paymentStatus !== "paid" && <Btn small tone="light" disabled={busy} onClick={() => call(`/api/admin/orders/${id}`, "PATCH", { paymentStatus: "paid" }, "Marked as paid")}>Mark paid</Btn>}
            {paymentStatus === "paid" && <Btn small tone="light" disabled={busy} onClick={() => call(`/api/admin/orders/${id}`, "PATCH", { paymentStatus: "unpaid" }, "Marked as unpaid")}>Mark unpaid</Btn>}
          </div>
        </div>
      </div>
    </Card>
  );
}
