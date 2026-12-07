"use client";

import { Btn, ConfirmBtn, useApi } from "./ui";

export function ReviewActions({ id, status }: { id: number; status: string }) {
  const { call, busy } = useApi();
  const set = (s: string, msg: string) => call(`/api/admin/reviews/${id}`, "PATCH", { status: s }, msg);
  return (
    <div className="flex flex-wrap gap-1.5">
      {status !== "approved" && <Btn small tone="gold" disabled={busy} onClick={() => set("approved", "Review approved, now visible")}>Approve</Btn>}
      {status !== "hidden" && <Btn small tone="light" disabled={busy} onClick={() => set("hidden", "Review hidden")}>Hide</Btn>}
      <ConfirmBtn small tone="ghost" className="text-red-600" disabled={busy} message="Delete this review permanently?" onConfirm={() => call(`/api/admin/reviews/${id}`, "DELETE", undefined, "Review deleted")}>Delete</ConfirmBtn>
    </div>
  );
}
