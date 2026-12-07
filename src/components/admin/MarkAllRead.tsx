"use client";

import { Btn, useApi } from "./ui";

export function MarkAllRead() {
  const { call, busy } = useApi();
  return <Btn tone="light" disabled={busy} onClick={() => call("/api/admin/notifications", "POST", { all: true }, "All marked as read")}>Mark all read</Btn>;
}
