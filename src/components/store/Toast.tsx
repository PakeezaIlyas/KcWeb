"use client";

import { AnimatePresence, motion } from "motion/react";
import { useStore } from "./StoreProvider";

export function Toast() {
  const { toast } = useStore();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[90] flex justify-center px-4" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div key={toast.id} initial={{ y: 30, opacity: 0, scale: 0.95 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 20, opacity: 0 }}
            className="flex items-center gap-3 rounded-full bg-ink/90 px-6 py-3.5 text-sm text-white shadow-lift backdrop-blur">
            <span className="h-2 w-2 rotate-45 bg-gold" />{toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
