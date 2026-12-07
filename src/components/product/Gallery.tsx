"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import clsx from "clsx";

export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [full, setFull] = useState(false);
  const touch = useRef<number | null>(null);
  const list = images.length ? images : [""];
  const go = (d: number) => setI(n => (n + d + list.length) % list.length);

  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFull(false);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="flex flex-col-reverse gap-4 lg:flex-row">
      {list.length > 1 && (
        <div className="no-scrollbar flex gap-3 overflow-x-auto lg:max-h-[720px] lg:w-24 lg:flex-col lg:overflow-y-auto">
          {list.map((src, k) => (
            <button key={k} onClick={() => setI(k)} aria-label={`Show image ${k + 1}`}
              className={clsx("relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-xl border-2 transition lg:w-full",
                k === i ? "border-gold" : "border-transparent opacity-60 hover:opacity-100")}>
              {src && <Image src={src} alt="" fill sizes="96px" className="object-cover" />}
            </button>
          ))}
        </div>
      )}
      <div
        className="relative aspect-[4/5] flex-1 cursor-zoom-in overflow-hidden rounded-[28px] bg-beige shadow-soft"
        onMouseMove={e => {
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
        onTouchStart={e => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={e => {
          if (touch.current == null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          touch.current = null;
        }}
        onClick={() => setFull(true)}>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            {list[i] && (
              <Image src={list[i]} alt={alt} fill priority={i === 0} sizes="(min-width:1024px) 50vw, 100vw"
                className="object-cover transition-transform duration-300 ease-out"
                style={zoom ? { transformOrigin: `${zoom.x}% ${zoom.y}%`, transform: "scale(2)" } : undefined} />
            )}
          </motion.div>
        </AnimatePresence>
        {list.length > 1 && (
          <>
            <button onClick={e => { e.stopPropagation(); go(-1); }} className="glass absolute left-4 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full" aria-label="Previous image"><ChevronLeft size={20} /></button>
            <button onClick={e => { e.stopPropagation(); go(1); }} className="glass absolute right-4 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full" aria-label="Next image"><ChevronRight size={20} /></button>
          </>
        )}
        <span className="glass pointer-events-none absolute bottom-4 right-4 grid h-10 w-10 place-items-center rounded-full"><Expand size={16} /></span>
      </div>

      <AnimatePresence>
        {full && (
          <motion.div className="fixed inset-0 z-[95] flex items-center justify-center bg-ink/95 p-4" onClick={() => setFull(false)}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white" aria-label="Close"><X /></button>
            <motion.div key={i} className="relative h-[86vh] w-full max-w-5xl" initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} onClick={e => e.stopPropagation()}>
              {list[i] && <Image src={list[i]} alt={alt} fill sizes="100vw" className="object-contain" />}
            </motion.div>
            {list.length > 1 && (
              <>
                <button onClick={e => { e.stopPropagation(); go(-1); }} className="absolute left-5 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white" aria-label="Previous"><ChevronLeft /></button>
                <button onClick={e => { e.stopPropagation(); go(1); }} className="absolute right-5 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white" aria-label="Next"><ChevronRight /></button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
