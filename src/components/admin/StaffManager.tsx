"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { ROLES, type Role } from "@/db/schema";
import { formatDate } from "@/lib/format";
import { Badge, Btn, ConfirmBtn, Field, input, Modal, useApi } from "./ui";
import { Table, td } from "./Table";

type U = { id: number; name: string; email: string; role: Role; active: boolean; lastLoginAt: string | null };
const ROLE_INFO: Record<Role, string> = {
  owner: "Everything, including settings, payments and staff accounts",
  manager: "Products, orders, customers, marketing and reports",
  staff: "Orders, inventory, and viewing products and customers",
};

export function StaffManager({ users, me }: { users: U[]; me: number }) {
  const { call, busy } = useApi();
  const [open, setOpen] = useState(false);
  const [d, setD] = useState({ name: "", email: "", role: "staff" as Role, password: "" });
  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await call("/api/admin/users", "POST", d, "Account created")) { setOpen(false); setD({ name: "", email: "", role: "staff", password: "" }); }
  };
  return (
    <>
      <div className="mb-6 grid gap-3 md:grid-cols-3">
        {ROLES.map(r => <div key={r} className="rounded-2xl border border-black/[0.06] bg-white p-4"><p className="text-sm font-semibold capitalize">{r}</p><p className="mt-1 text-xs text-stone">{ROLE_INFO[r]}</p></div>)}
      </div>
      <div className="mb-4 flex justify-end"><Btn onClick={() => setOpen(true)}><Plus size={16} />Add team member</Btn></div>
      <Table head={["Name", "Role", "Last sign-in", "Status", ""]}>
        {users.map(u => (
          <tr key={u.id}>
            <td className={td}><span className="font-medium">{u.name}</span>{u.id === me && <span className="text-xs text-stone"> (you)</span>}<span className="block text-xs text-stone">{u.email}</span></td>
            <td className={td}>
              <select value={u.role} disabled={busy || u.id === me} onChange={e => call(`/api/admin/users/${u.id}`, "PATCH", { role: e.target.value }, "Role updated")} className={`${input} !w-32 !py-1.5 capitalize`} aria-label="Role">
                {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </td>
            <td className={`${td} text-stone`}>{u.lastLoginAt ? formatDate(u.lastLoginAt, true) : "Never"}</td>
            <td className={td}><Badge tone={u.active ? "green" : "gray"}>{u.active ? "Active" : "Disabled"}</Badge></td>
            <td className={`${td} text-right`}>
              {u.id !== me && <div className="flex justify-end gap-1">
                <Btn small tone="light" disabled={busy} onClick={() => call(`/api/admin/users/${u.id}`, "PATCH", { active: !u.active }, u.active ? "Account disabled" : "Account enabled")}>{u.active ? "Disable" : "Enable"}</Btn>
                <ConfirmBtn small tone="ghost" className="text-red-600" message={`Delete ${u.name}'s account?`} onConfirm={() => call(`/api/admin/users/${u.id}`, "DELETE", undefined, "Account deleted")}>Delete</ConfirmBtn>
              </div>}
            </td>
          </tr>
        ))}
      </Table>
      <Modal open={open} onClose={() => setOpen(false)} title="Add team member">
        <form onSubmit={create} className="flex flex-col gap-4">
          <Field label="Name"><input required value={d.name} onChange={e => setD({ ...d, name: e.target.value })} className={input} /></Field>
          <Field label="Email"><input required type="email" value={d.email} onChange={e => setD({ ...d, email: e.target.value })} className={input} /></Field>
          <Field label="Role"><select value={d.role} onChange={e => setD({ ...d, role: e.target.value as Role })} className={`${input} capitalize`}>{ROLES.map(r => <option key={r} value={r}>{r}</option>)}</select></Field>
          <Field label="Temporary password" hint="At least 10 characters. Share it privately; they can change it under My account."><input required minLength={10} type="text" autoComplete="off" value={d.password} onChange={e => setD({ ...d, password: e.target.value })} className={input} /></Field>
          <Btn disabled={busy}>{busy ? "Creating..." : "Create account"}</Btn>
        </form>
      </Modal>
    </>
  );
}
