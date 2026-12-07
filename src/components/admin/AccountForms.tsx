"use client";

import { useState } from "react";
import { Btn, Card, Field, input, useApi } from "./ui";
import { formatDate } from "@/lib/format";

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const { call, busy } = useApi();
  const [d, setD] = useState({ name, email, currentPassword: "" });
  const changedEmail = d.email.trim().toLowerCase() !== email;
  return (
    <Card title="Profile">
      <form className="flex flex-col gap-4" onSubmit={async e => { e.preventDefault(); if (await call("/api/admin/account", "PATCH", { name: d.name, email: d.email, currentPassword: changedEmail ? d.currentPassword : undefined }, "Profile saved")) setD(x => ({ ...x, currentPassword: "" })); }}>
        <Field label="Name"><input required value={d.name} onChange={e => setD({ ...d, name: e.target.value })} className={input} /></Field>
        <Field label="Email (used to sign in)"><input required type="email" value={d.email} onChange={e => setD({ ...d, email: e.target.value })} className={input} /></Field>
        {changedEmail && <Field label="Current password" hint="Required to change your email"><input required type="password" value={d.currentPassword} onChange={e => setD({ ...d, currentPassword: e.target.value })} className={input} autoComplete="current-password" /></Field>}
        <Btn disabled={busy} className="w-fit">Save profile</Btn>
      </form>
    </Card>
  );
}

export function PasswordForm() {
  const { call, busy } = useApi();
  const [d, setD] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const mismatch = d.confirm && d.confirm !== d.newPassword;
  return (
    <Card title="Change password">
      <form className="flex flex-col gap-4" onSubmit={async e => {
        e.preventDefault();
        if (mismatch) return;
        if (await call("/api/admin/account", "PATCH", { currentPassword: d.currentPassword, newPassword: d.newPassword }, "Password changed. Other devices were signed out.")) setD({ currentPassword: "", newPassword: "", confirm: "" });
      }}>
        <Field label="Current password"><input required type="password" autoComplete="current-password" value={d.currentPassword} onChange={e => setD({ ...d, currentPassword: e.target.value })} className={input} /></Field>
        <Field label="New password" hint="At least 10 characters"><input required minLength={10} type="password" autoComplete="new-password" value={d.newPassword} onChange={e => setD({ ...d, newPassword: e.target.value })} className={input} /></Field>
        <Field label="Confirm new password"><input required type="password" autoComplete="new-password" value={d.confirm} onChange={e => setD({ ...d, confirm: e.target.value })} className={input} /></Field>
        {mismatch && <p className="text-xs text-red-600">The passwords do not match.</p>}
        <Btn disabled={busy || !!mismatch} className="w-fit">Change password</Btn>
      </form>
    </Card>
  );
}

export function SessionList({ sessions }: { sessions: { id: string; current: boolean; userAgent: string | null; ip: string | null; lastSeenAt: string }[] }) {
  const { call, busy } = useApi();
  const device = (ua: string | null) => !ua ? "Unknown device" : `${/Mobile|Android|iPhone/.test(ua) ? "Phone" : "Computer"} · ${/Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Browser"}`;
  return (
    <Card title="Signed-in devices" action={sessions.length > 1 && <Btn small tone="light" disabled={busy} onClick={() => call("/api/admin/sessions", "DELETE", { others: true }, "Other devices signed out")}>Sign out all others</Btn>}>
      <ul className="divide-y divide-black/5 text-sm">
        {sessions.map(s => (
          <li key={s.id} className="flex items-center justify-between gap-3 py-3">
            <span>{device(s.userAgent)}{s.current && <span className="ml-2 text-xs font-medium text-emerald-700">This device</span>}
              <span className="block text-xs text-stone">{s.ip || "IP unknown"} · active {formatDate(s.lastSeenAt, true)}</span></span>
            {!s.current && <Btn small tone="ghost" disabled={busy} onClick={() => call("/api/admin/sessions", "DELETE", { id: s.id }, "Device signed out")}>Sign out</Btn>}
          </li>
        ))}
      </ul>
    </Card>
  );
}
