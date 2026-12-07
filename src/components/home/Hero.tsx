"use client";

import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { ButtonLink } from "@/components/ui/Button";

type Slide = { id: number; title: string; subtitle: string; image: string; link: string; ctaLabel: string };
const ease = [0.22, 1, 0.36, 1] as const;

export function Hero({ slides, whatsapp }: { slides: Slide[]; whatsapp: string }) {
  const [i, setI] = useState(0);
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(() => setI(n => (n + 1) % slides.length), 6500);
    return () => clearInterval(t);
  }, [slides.length, i]);

  const s = slides[i];
  if (!s) return null;
  const href = (link: string) => link === "whatsapp" ? `https://wa.me/${whatsapp}` : link || "/shop";
  const words = s.title.split(" ");

  return (
    <section ref={ref} className="relative h-[100svh] min-h-[620px] overflow-hidden bg-ink text-white" aria-roledescription="carousel">
      <motion.div style={{ y }} className="absolute inset-0">
        <AnimatePresence initial={false}>
          <motion.div key={s.id} className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.12 }} animate={{ opacity: 1, scale: 1.02 }} exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 1.4, ease }, scale: { duration: 8, ease: "linear" } }}>
            <Image src={s.image} alt="" fill priority={i === 0} sizes="100vw" className="object-cover object-center" />
          </motion.div>
        </AnimatePresence>
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/35 to-ink/45" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_80%,rgba(212,175,55,0.18),transparent_55%)]" />

      <motion.div style={{ opacity: fade }} className="container-lux relative flex h-full flex-col justify-end pb-28 md:pb-32">
        <AnimatePresence mode="wait">
          <motion.div key={s.id} className="max-w-3xl" exit={{ opacity: 0, y: -20, transition: { duration: 0.4 } }}>
            <motion.p className="eyebrow !text-gold-light" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 0.2 }}>
              Karan Collection · {String(i + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
            </motion.p>
            <h1 className="mt-5 font-display text-[clamp(2.8rem,7vw,6.4rem)] leading-[0.98]">
              {words.map((w, k) => (
                <span key={k} className="mr-[0.22em] inline-block overflow-hidden pb-[0.08em] align-bottom">
                  <motion.span className={clsx("inline-block", k === words.length - 1 && "italic text-gold-light")}
                    initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 1.1, ease, delay: 0.3 + k * 0.07 }}>
                    {w}
                  </motion.span>
                </span>
              ))}
            </h1>
            <motion.p className="mt-6 max-w-xl text-base leading-relaxed text-white/80 md:text-lg"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.7 }}>
              {s.subtitle}
            </motion.p>
            <motion.div className="mt-10 flex flex-wrap gap-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.85 }}>
              <ButtonLink href={href(s.link)} variant="gold">{s.ctaLabel || "Shop Now"}</ButtonLink>
              <ButtonLink href="/shop" variant="light">Explore Collection</ButtonLink>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {slides.length > 1 && (
        <div className="container-lux absolute inset-x-0 bottom-10 flex items-center justify-between">
          <div className="flex gap-3">
            {slides.map((sl, k) => (
              <button key={sl.id} onClick={() => setI(k)} aria-label={`Slide ${k + 1}`} className="group h-6 w-14 py-2.5">
                <span className="block h-[2px] w-full overflow-hidden bg-white/25">
                  {k === i && <motion.span className="block h-full bg-gold" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: 6.5, ease: "linear" }} />}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
      <Link href="#below-hero" aria-label="Scroll down" className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-white/70 md:flex">
        Scroll
        <span className="relative h-12 w-px overflow-hidden bg-white/25">
          <motion.span className="absolute inset-x-0 top-0 h-1/2 bg-gold" animate={{ y: ["-100%", "200%"] }} transition={{ duration: 1.8, repeat: Infinity, ease }} />
        </span>
      </Link>
    </section>
  );
}
