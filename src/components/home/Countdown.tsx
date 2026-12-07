"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return [["Days", Math.floor(s / 86400)], ["Hours", Math.floor(s / 3600) % 24], ["Mins", Math.floor(s / 60) % 60], ["Secs", s % 60]] as const;
}

export function Countdown({ endsAt }: { endsAt: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const target = new Date(endsAt).getTime();
  const left = now == null ? 0 : target - now;
  return (
    <div className="flex gap-3" aria-label="Time left">
      {parts(left).map(([label, v]) => (
        <div key={label} className="glass flex w-[74px] flex-col items-center rounded-2xl !border-white/15 !bg-white/10 py-4">
          <div className="relative h-9 overflow-hidden font-display text-3xl tabular-nums text-white">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={v} className="block" initial={{ y: "-100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ duration: 0.35 }}>
                {String(v).padStart(2, "0")}
              </motion.span>
            </AnimatePresence>
          </div>
          <span className="mt-1 text-[10px] uppercase tracking-[0.24em] text-white/55">{label}</span>
        </div>
      ))}
    </div>
  );
}
