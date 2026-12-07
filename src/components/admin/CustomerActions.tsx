"use client";

import { useRouter } from "next/navigation";
import { Btn, ConfirmBtn, useApi } from "./ui";

export function CustomerActions({ id, blocked, canEdit }: { id: number; blocked: boolean; canEdit: boolean }) {
  const router = useRouter();
  const { call, busy } = useApi();
  if (!canEdit) return null;
  return (
    <div className="flex gap-2">
      <Btn tone={blocked ? "light" : "danger"} disabled={busy} onClick={() => call(`/api/admin/customers/${id}`, "PATCH", { blocked: !blocked }, blocked ? "Customer unblocked" : "Customer blocked")}>
        {blocked ? "Unblock" : "Block customer"}
      </Btn>
      <ConfirmBtn tone="light" className="text-red-600" disabled={busy} message="Delete this customer? Their past orders stay in the system but are no longer linked."
        onConfirm={async () => { if (await call(`/api/admin/customers/${id}`, "DELETE", undefined, "Customer deleted")) router.push("/admin/customers"); }}>
        Delete
      </ConfirmBtn>
    </div>
  );
}
