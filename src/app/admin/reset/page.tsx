"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AuthCard, darkField } from "@/components/admin/AuthCard";

function ResetForm() {
  const token = useSearchParams().get("token") || "";
  const [state, setState] = useState<"idle" | "done">("idle");
  const [error, setError] = useState("");
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get("password") !== f.get("confirm")) return setError("Passwords do not match");
    const res = await fetch("/api/admin/auth/reset", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, password: f.get("password") }) });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) return setError(d.error || "Reset failed");
    setState("done");
  };
  if (state === "done") return <p className="text-center text-sm text-white/70">Password updated. <Link href="/admin/login" className="text-gold underline">Sign in</Link></p>;
  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <input name="password" type="password" required minLength={10} placeholder="New password (10+ characters)" className={darkField} />
      <input name="confirm" type="password" required minLength={10} placeholder="Confirm new password" className={darkField} />
      {error && <p className="rounded-lg bg-red-500/15 px-3 py-2 text-sm text-red-200">{error}</p>}
      <button className="h-12 rounded-full bg-gold text-xs font-semibold uppercase tracking-[0.2em] text-ink">Set new password</button>
    </form>
  );
}

export default function ResetPage() {
  return <AuthCard title="Choose a new password"><Suspense><ResetForm /></Suspense></AuthCard>;
}
