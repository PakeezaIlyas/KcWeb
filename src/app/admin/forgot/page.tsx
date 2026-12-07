"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthCard, darkField } from "@/components/admin/AuthCard";

export default function ForgotPage() {
  const [done, setDone] = useState(false);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    await fetch("/api/admin/auth/forgot", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: f.get("email") }) });
    setDone(true);
  };
  return (
    <AuthCard title="Reset password" subtitle="We will email you a link to choose a new password">
      {done ? (
        <p className="text-center text-sm text-white/70">If that email belongs to an admin account, a reset link is on its way. The link expires in 1 hour.</p>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-4">
          <input name="email" type="email" required placeholder="Admin email" className={darkField} />
          <button className="h-12 rounded-full bg-gold text-xs font-semibold uppercase tracking-[0.2em] text-ink">Send reset link</button>
        </form>
      )}
      <Link href="/admin/login" className="mx-auto mt-6 block w-fit text-xs text-white/50 hover:text-white">Back to sign in</Link>
    </AuthCard>
  );
}
