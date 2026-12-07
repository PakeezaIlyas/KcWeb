"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import clsx from "clsx";

export function NewsletterForm({ dark }: { dark?: boolean }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("busy");
    const res = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
    const d = await res.json().catch(() => ({}));
    if (res.ok) { setState("done"); setEmail(""); } else { setState("error"); setMsg(d.error || "Please try again"); }
  };
  return (
    <form onSubmit={submit} className="w-full">
      <div className={clsx("flex items-center gap-2 rounded-full border p-1.5 pl-6 transition focus-within:border-gold",
        dark ? "border-white/20 bg-white/5" : "border-ink/15 bg-white shadow-soft")}>
        <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Your email address" aria-label="Email address"
          className={clsx("min-w-0 flex-1 bg-transparent text-sm outline-none", dark ? "text-white placeholder:text-white/40" : "placeholder:text-stone/70")} />
        <button disabled={state === "busy"} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold text-ink transition hover:scale-105 disabled:opacity-60" aria-label="Subscribe">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={state === "done" ? "ok" : "go"} initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }}>
              {state === "done" ? <Check size={18} /> : <ArrowRight size={18} />}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
      <p className={clsx("mt-3 h-4 text-xs", state === "error" ? "text-[#d85a52]" : dark ? "text-white/50" : "text-stone")}>
        {state === "done" ? "Thank you, you are on the list." : state === "error" ? msg : "New arrivals and private offers. No spam."}
      </p>
    </form>
  );
}
