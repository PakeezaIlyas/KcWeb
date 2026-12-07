"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import clsx from "clsx";

/* ---------- Toasts + API helper ---------- */
type Toast = { id: number; text: string; tone: "ok" | "error" };
const ToastCtx = createContext<(text: string, tone?: Toast["tone"]) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function AdminToaster({ children }: { children: React.ReactNode }) {
  const [list, setList] = useState<Toast[]>([]);
  const push = useCallback((text: string, tone: Toast["tone"] = "ok") => {
    const id = Date.now() + Math.random();
    setList(l => [...l, { id, text, tone }]);
    setTimeout(() => setList(l => l.filter(t => t.id !== id)), 3200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-5 right-5 z-[200] flex flex-col gap-2">
        <AnimatePresence>
          {list.map(t => (
            <motion.div key={t.id} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }}
              className={clsx("rounded-xl px-5 py-3 text-sm shadow-lift", t.tone === "ok" ? "bg-ink text-white" : "bg-red-600 text-white")}>{t.text}</motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

export function useApi() {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const call = useCallback(async <T = Record<string, unknown>>(url: string, method: string, data?: unknown, success?: string): Promise<T | null> => {
    setBusy(true);
    try {
      const isForm = data instanceof FormData;
      const res = await fetch(url, {
        method, body: data === undefined ? undefined : isForm ? data : JSON.stringify(data),
        headers: isForm || data === undefined ? undefined : { "Content-Type": "application/json" },
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 401) { router.push("/admin/login"); return null; }
      if (!res.ok) { toast(json.error || "Something went wrong", "error"); return null; }
      if (success) toast(success);
      router.refresh();
      return json as T;
    } catch {
      toast("Network error", "error");
      return null;
    } finally {
      setBusy(false);
    }
  }, [router, toast]);
  return { call, busy };
}

/* ---------- Primitives ---------- */
export function Card({ className, children, title, action }: { className?: string; children: React.ReactNode; title?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className={clsx("rounded-2xl border border-black/[0.06] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)]", className)}>
      {(title || action) && <div className="mb-5 flex items-center justify-between gap-4"><h2 className="text-[15px] font-semibold">{title}</h2>{action}</div>}
      {children}
    </section>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="font-display text-3xl">{title}</h1>{subtitle && <p className="mt-1 text-sm text-stone">{subtitle}</p>}</div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

type BtnProps = React.ComponentProps<"button"> & { tone?: "dark" | "gold" | "light" | "danger" | "ghost"; small?: boolean };
export function Btn({ tone = "dark", small, className, ...rest }: BtnProps) {
  return (
    <button {...rest} className={clsx(
      "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50",
      small ? "h-8 px-3 text-xs" : "h-10 px-4 text-sm",
      tone === "dark" && "bg-ink text-white hover:bg-ink-soft",
      tone === "gold" && "bg-gold text-ink hover:brightness-105",
      tone === "light" && "border border-black/10 bg-white hover:border-black/30",
      tone === "danger" && "bg-red-600 text-white hover:bg-red-700",
      tone === "ghost" && "hover:bg-black/5",
      className)} />
  );
}

export const input = "w-full rounded-xl border border-black/10 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-gold focus:ring-4 focus:ring-gold/15";

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={clsx("block", className)}>
      <span className="mb-1.5 block text-xs font-medium text-stone">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-stone/80">{hint}</span>}
    </label>
  );
}

export function Toggle({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label?: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2.5 text-sm disabled:opacity-50">
      <span className={clsx("relative h-6 w-11 rounded-full transition", checked ? "bg-gold" : "bg-black/15")}>
        <span className={clsx("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", checked ? "left-[22px]" : "left-0.5")} />
      </span>
      {label && <span>{label}</span>}
    </button>
  );
}

const BADGE: Record<string, string> = {
  green: "bg-emerald-50 text-emerald-700 ring-emerald-600/20", amber: "bg-amber-50 text-amber-700 ring-amber-600/20",
  red: "bg-red-50 text-red-700 ring-red-600/20", blue: "bg-sky-50 text-sky-700 ring-sky-600/20",
  gray: "bg-black/[0.04] text-stone ring-black/10", gold: "bg-gold/15 text-gold-dark ring-gold/30", violet: "bg-violet-50 text-violet-700 ring-violet-600/20",
};
export function Badge({ tone = "gray", children }: { tone?: keyof typeof BADGE; children: React.ReactNode }) {
  return <span className={clsx("inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 ring-inset", BADGE[tone])}>{children}</span>;
}
export const STATUS_TONE: Record<string, keyof typeof BADGE> = {
  pending: "amber", confirmed: "blue", processing: "blue", packed: "violet", shipped: "violet",
  out_for_delivery: "violet", delivered: "green", cancelled: "red", refunded: "gray",
};

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[150] grid place-items-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm" onClick={onClose}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div role="dialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()}
            className={clsx("relative w-full rounded-2xl bg-white p-7 shadow-lift", wide ? "max-w-3xl" : "max-w-lg")}
            initial={{ y: 24, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: 16, opacity: 0 }}>
            <div className="mb-6 flex items-center justify-between"><h2 className="text-lg font-semibold">{title}</h2>
              <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-black/5" aria-label="Close"><X size={18} /></button></div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmBtn({ onConfirm, children, message = "Are you sure?", ...rest }: BtnProps & { onConfirm: () => void; message?: string }) {
  return <Btn {...rest} type="button" onClick={() => { if (confirm(message)) onConfirm(); }}>{children}</Btn>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl border border-dashed border-black/10 py-14 text-center text-sm text-stone">{children}</div>;
}
