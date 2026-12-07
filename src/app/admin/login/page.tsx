"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthCard, darkField } from "@/components/admin/AuthCard";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true); setError("");
    const res = await fetch("/api/admin/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: f.get("email"), password: f.get("password") }) });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) { setBusy(false); return setError(d.error || "Sign in failed"); }
    router.replace("/admin");
    router.refresh();
  };
  return (
    <AuthCard title="Store Admin" subtitle="Sign in to manage Karan Collection">
      <form onSubmit={submit} className="flex flex-col gap-4">
        <label><span className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-white/50">Email</span><input name="email" type="email" required autoComplete="username" className={darkField} /></label>
        <label><span className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-white/50">Password</span><input name="password" type="password" required autoComplete="current-password" className={darkField} /></label>
        {error && <p className="rounded-lg bg-red-500/15 px-3 py-2 text-sm text-red-200">{error}</p>}
        <button disabled={busy} className="mt-2 h-12 rounded-full bg-gradient-to-r from-gold-light via-gold to-gold-dark text-xs font-semibold uppercase tracking-[0.2em] text-ink transition hover:brightness-110 disabled:opacity-60">{busy ? "Signing in..." : "Sign in"}</button>
        <Link href="/admin/forgot" className="mx-auto mt-2 text-xs text-white/50 hover:text-white">Forgot password?</Link>
      </form>
    </AuthCard>
  );
}
