"use client";

import { Toggle, useApi } from "./ui";

/** Inline switch that PATCHes one boolean field. */
export function QuickToggle({ url, field, value, label, disabled }: { url: string; field: string; value: boolean; label: string; disabled?: boolean }) {
  const { call, busy } = useApi();
  return <Toggle checked={value} label={label} disabled={disabled || busy} onChange={v => call(url, "PATCH", { [field]: v }, "Updated")} />;
}
