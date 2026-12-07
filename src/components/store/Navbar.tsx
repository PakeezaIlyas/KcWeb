"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { useStore } from "./StoreProvider";

type NavCategory = { name: string; slug: string; image: string; count: number };

const COLLECTIONS = [
  { label: "New Arrivals", href: "/shop?sort=newest", note: "The latest pieces" },
  { label: "Best Sellers", href: "/shop?sort=featured", note: "Most loved" },
  { label: "Flash Sale", href: "/shop?sale=1", note: "Limited-time prices" },
  { label: "Limited Edition", href: "/shop?limited=1", note: "Rare finds" },
];

export function Navbar({ categories }: { categories: NavCategory[] }) {
  const pathname = usePathname();
  const transparentTop = pathname === "/";
  const { cartCount, wishlist, setCartOpen, setSearchOpen, cartPulse } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState<null | "shop" | "collections">(null);
  const [mobile, setMobile] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => { setMobile(false); setOpen(null); }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobile]);

  const solid = !transparentTop || scrolled || open !== null;
  const hover = (menu: "shop" | "collections" | null) => {
    clearTimeout(closeTimer.current);
    if (menu) setOpen(menu); else closeTimer.current = setTimeout(() => setOpen(null), 160);
  };

  const navLink = "link-underline py-2 text-[12px] font-medium uppercase tracking-[0.2em]";
  const iconBtn = "relative grid h-10 w-10 place-items-center rounded-full transition hover:bg-current/10";

  return (
    <>
      <header
        className={clsx(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-[var(--ease-lux)]",
          solid ? "border-b border-line bg-ivory/80 text-ink shadow-[0_10px_30px_-20px_rgba(0,0,0,0.25)] backdrop-blur-xl backdrop-saturate-150" : "text-white",
        )}
        onMouseLeave={() => hover(null)}>
        <div className={clsx("container-lux grid grid-cols-[1fr_auto_1fr] items-center gap-4 transition-all duration-500", scrolled ? "h-[68px]" : "h-[84px]")}>
          <nav className="flex items-center gap-8" aria-label="Main">
            <button className={clsx(iconBtn, "lg:hidden")} onClick={() => setMobile(true)} aria-label="Open menu"><Menu size={22} strokeWidth={1.5} /></button>
            <div className="hidden items-center gap-8 lg:flex">
              <button className={clsx(navLink, "flex items-center gap-1.5")} onMouseEnter={() => hover("shop")} onFocus={() => hover("shop")}
                aria-expanded={open === "shop"} onClick={() => setOpen(open === "shop" ? null : "shop")}>
                Shop <ChevronDown size={14} className={clsx("transition-transform duration-300", open === "shop" && "rotate-180")} />
              </button>
              <button className={clsx(navLink, "flex items-center gap-1.5")} onMouseEnter={() => hover("collections")} onFocus={() => hover("collections")}
                aria-expanded={open === "collections"} onClick={() => setOpen(open === "collections" ? null : "collections")}>
                Collections <ChevronDown size={14} className={clsx("transition-transform duration-300", open === "collections" && "rotate-180")} />
              </button>
              <Link href="/#story" className={navLink} onMouseEnter={() => hover(null)}>Our Story</Link>
              <Link href="/help" className={navLink} onMouseEnter={() => hover(null)}>Help</Link>
            </div>
          </nav>

          <Link href="/" className="block" aria-label="Karan Collection home">
            <Image src="/images/karan-logo-sm.png" alt="Karan Collection" width={420} height={231} priority
              className={clsx("w-auto transition-all duration-500 ease-[var(--ease-lux)]", scrolled ? "h-11" : "h-14",
                !solid && "drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]")} />
          </Link>

          <div className="flex items-center justify-end gap-1">
            <button className={iconBtn} onClick={() => setSearchOpen(true)} aria-label="Search"><Search size={20} strokeWidth={1.5} /></button>
            <Link href="/account" className={clsx(iconBtn, "max-sm:hidden")} aria-label="My orders"><User size={20} strokeWidth={1.5} /></Link>
            <Link href="/wishlist" className={iconBtn} aria-label="Wishlist">
              <Heart size={20} strokeWidth={1.5} />
              {wishlist.length > 0 && <span className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold px-1 text-[10px] font-semibold text-ink">{wishlist.length}</span>}
            </Link>
            <button className={iconBtn} onClick={() => setCartOpen(true)} aria-label="Open bag">
              <motion.span key={cartPulse} animate={cartPulse ? { scale: [1, 1.3, 1], rotate: [0, -10, 0] } : {}} transition={{ duration: 0.5 }}>
                <ShoppingBag size={20} strokeWidth={1.5} />
              </motion.span>
              {cartCount > 0 && <span className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold px-1 text-[10px] font-semibold text-ink">{cartCount}</span>}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div key={open} onMouseEnter={() => hover(open)}
              initial={{ opacity: 0, y: -12, clipPath: "inset(0 0 100% 0)" }}
              animate={{ opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" }}
              exit={{ opacity: 0, y: -8, clipPath: "inset(0 0 100% 0)" }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 top-full border-b border-line bg-ivory/95 text-ink shadow-lift backdrop-blur-xl">
              <div className="container-lux py-10">
                {open === "shop" ? (
                  <div className="grid grid-cols-[220px_1fr] gap-12">
                    <div className="flex flex-col gap-3">
                      <span className="eyebrow mb-2">Categories</span>
                      <Link href="/shop" className="link-underline w-fit font-display text-xl">All pieces</Link>
                      {categories.map(c => <Link key={c.slug} href={`/shop?category=${c.slug}`} className="link-underline w-fit font-display text-xl">{c.name}</Link>)}
                    </div>
                    <div className="grid grid-cols-4 gap-5">
                      {categories.slice(0, 4).map((c, i) => (
                        <motion.div key={c.slug} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i + 0.1 }}>
                          <Link href={`/shop?category=${c.slug}`} className="group block">
                            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-beige">
                              {c.image && <Image src={c.image} alt="" fill sizes="240px" className="object-cover transition duration-1000 group-hover:scale-110" />}
                            </div>
                            <p className="mt-3 font-display text-lg">{c.name}</p>
                            <p className="text-xs text-stone">{c.count} pieces</p>
                          </Link>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-6">
                    {COLLECTIONS.map((c, i) => (
                      <motion.div key={c.href} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i + 0.1 }}>
                        <Link href={c.href} className="group block rounded-2xl border border-line bg-white p-7 transition duration-500 hover:-translate-y-1 hover:border-gold/50 hover:shadow-soft">
                          <p className="font-display text-2xl">{c.label}</p>
                          <p className="mt-1 text-sm text-stone">{c.note}</p>
                          <span className="mt-6 inline-block text-[11px] uppercase tracking-[0.2em] text-gold-dark transition group-hover:translate-x-1">Explore →</span>
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <AnimatePresence>
        {mobile && (
          <>
            <motion.div className="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-sm" onClick={() => setMobile(false)}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.aside className="fixed inset-y-0 left-0 z-[61] flex w-[86%] max-w-sm flex-col bg-ivory text-ink"
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Menu">
              <div className="flex items-center justify-between border-b border-line px-6 py-4">
                <Image src="/images/karan-logo-sm.png" alt="Karan Collection" width={420} height={231} className="h-10 w-auto" />
                <button onClick={() => setMobile(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-ink/5" aria-label="Close menu"><X size={22} strokeWidth={1.5} /></button>
              </div>
              <nav className="flex-1 overflow-y-auto px-6 py-6">
                {[{ label: "All pieces", href: "/shop" }, ...categories.map(c => ({ label: c.name, href: `/shop?category=${c.slug}` })), ...COLLECTIONS, { label: "Our Story", href: "/#story" }, { label: "Wishlist", href: "/wishlist" }, { label: "My Orders", href: "/account" }, { label: "Help", href: "/help" }]
                  .map((l, i) => (
                    <motion.div key={l.href + l.label} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.04 }}>
                      <Link href={l.href} onClick={() => setMobile(false)} className="flex items-center justify-between border-b border-line py-4 font-display text-xl">
                        {l.label}<span className="text-gold">→</span>
                      </Link>
                    </motion.div>
                  ))}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
