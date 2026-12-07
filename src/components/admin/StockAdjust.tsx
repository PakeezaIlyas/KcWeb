"use client";

import { useState } from "react";
import { Btn, input, useApi } from "./ui";

export function StockAdjust({ id }: { id: number }) {
  const { call, busy } = useApi();
  const [change, setChange] = useState("");
  const [reason, setReason] = useState("restock");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = Number(change);
    if (!n) return;
    if (await call("/api/admin/inventory", "POST", { productId: id, change: n, reason }, "Stock updated")) setChange("");
  };
  return (
    <form onSubmit={submit} className="flex items-center gap-2">
      <input type="number" value={change} onChange={e => setChange(e.target.value)} placeholder="+/-" className={`${input} !w-20 !py-1.5`} aria-label="Stock change" />
      <select value={reason} onChange={e => setReason(e.target.value)} className={`${input} !w-32 !py-1.5`} aria-label="Reason">
        <option value="restock">Restock</option><option value="adjustment">Correction</option><option value="damaged">Damaged</option><option value="returned">Returned</option>
      </select>
      <Btn small disabled={busy || !Number(change)}>Apply</Btn>
    </form>
  );
}
