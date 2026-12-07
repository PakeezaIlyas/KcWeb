"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

/** Brand loading screen, shown once per browser session. */
export function Splash() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (sessionStorage.getItem("kc-splash")) return;
    sessionStorage.setItem("kc-splash", "1");
    setShow(true);
    const done = () => setTimeout(() => setShow(false), 900);
    if (document.readyState === "complete") done(); else window.addEventListener("load", done, { once: true });
    const max = setTimeout(() => setShow(false), 3000);
    return () => clearTimeout(max);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="fixed inset-0 z-[100] grid place-items-center bg-ivory" aria-hidden
          exit={{ clipPath: "inset(0 0 100% 0)" }} transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}>
          <div className="flex flex-col items-center gap-7">
            <motion.div initial={{ opacity: 0, y: 16, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1 }}>
              <Image src="/images/karan-logo-sm.png" alt="" width={420} height={231} priority className="w-56" />
            </motion.div>
            <div className="h-px w-40 overflow-hidden bg-line">
              <motion.div className="h-full bg-gradient-to-r from-gold-light via-gold to-gold-dark" initial={{ x: "-100%" }} animate={{ x: "0%" }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
