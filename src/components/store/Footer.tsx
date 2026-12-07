import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { StoreSettings } from "@/lib/settings";
import { paymentAvailability } from "@/lib/settings";
import { FacebookIcon, InstagramIcon, PaymentBadges, TiktokIcon, WhatsappIcon } from "@/components/ui/Social";
import { NewsletterForm } from "./Newsletter";

export function Footer({ settings, categories }: { settings: StoreSettings; categories: { name: string; slug: string }[] }) {
  const s = settings.store;
  const pay = paymentAvailability(settings);
  const methods = [pay.cod && "Cash on Delivery", pay.stripe && "Visa", pay.stripe && "Mastercard", pay.paypal && "PayPal", pay.bank && "Bank Transfer", pay.bank && "JazzCash", pay.bank && "Easypaisa"].filter(Boolean) as string[];
  const socials = [
    s.instagram && { href: s.instagram.startsWith("http") ? s.instagram : `https://instagram.com/${s.instagram.replace("@", "")}`, icon: <InstagramIcon />, label: "Instagram" },
    s.facebook && { href: s.facebook, icon: <FacebookIcon />, label: "Facebook" },
    s.tiktok && { href: s.tiktok, icon: <TiktokIcon />, label: "TikTok" },
    { href: `https://wa.me/${s.whatsapp}`, icon: <WhatsappIcon />, label: "WhatsApp" },
  ].filter(Boolean) as { href: string; icon: React.ReactNode; label: string }[];

  const col = "flex flex-col gap-3 text-sm text-white/60";
  const head = "mb-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold";
  const link = "w-fit transition hover:translate-x-1 hover:text-white";

  return (
    <footer className="relative overflow-hidden bg-ink text-white">
      <div className="pointer-events-none absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-gold/10 blur-3xl" />
      <div className="container-lux relative grid gap-14 py-20 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.5fr]">
        <div className="flex flex-col gap-6">
          <Image src="/images/karan-logo-sm.png" alt="Karan Collection" width={420} height={231} className="h-20 w-auto self-start" />
          <p className="max-w-xs text-sm leading-relaxed text-white/60">{s.tagline}. Every piece presented gift-ready and handled personally.</p>
          <div className="flex gap-2">
            {socials.map(x => (
              <a key={x.label} href={x.href} target="_blank" rel="noopener" aria-label={x.label}
                className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white/80 transition duration-300 hover:-translate-y-1 hover:border-gold hover:bg-gold hover:text-ink">
                {x.icon}
              </a>
            ))}
          </div>
        </div>
        <div className={col}>
          <p className={head}>Shop</p>
          <Link href="/shop" className={link}>All pieces</Link>
          {categories.map(c => <Link key={c.slug} href={`/shop?category=${c.slug}`} className={link}>{c.name}</Link>)}
          <Link href="/shop?sale=1" className={link}>Sale</Link>
        </div>
        <div className={col}>
          <p className={head}>Company</p>
          <Link href="/#story" className={link}>Our Story</Link>
          <Link href="/shop?limited=1" className={link}>Limited Edition</Link>
          <Link href="/wishlist" className={link}>Wishlist</Link>
        </div>
        <div className={col}>
          <p className={head}>Customer Care</p>
          <Link href="/account" className={link}>Track an order</Link>
          <Link href="/help#shipping" className={link}>Shipping</Link>
          <Link href="/help#returns" className={link}>Returns & exchanges</Link>
          <Link href="/help#size-guide" className={link}>Size guide</Link>
          <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener" className={link}>WhatsApp support</a>
        </div>
        <div className="flex flex-col gap-5">
          <p className={head}>Stay in the know</p>
          <NewsletterForm dark />
          <div className="flex flex-col gap-2.5 text-sm text-white/60">
            <a href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-3 hover:text-white"><Phone size={15} className="text-gold" />{s.phone}</a>
            {s.email && <a href={`mailto:${s.email}`} className="flex items-center gap-3 hover:text-white"><Mail size={15} className="text-gold" />{s.email}</a>}
            {s.address && <span className="flex items-start gap-3"><MapPin size={15} className="mt-0.5 shrink-0 text-gold" />{s.address}</span>}
          </div>
        </div>
      </div>
      <div className="container-lux relative flex flex-col items-start justify-between gap-5 border-t border-white/10 py-7 text-xs text-white/45 md:flex-row md:items-center">
        <span>© {new Date().getFullYear()} {s.name}. All rights reserved.</span>
        <PaymentBadges methods={methods} />
      </div>
    </footer>
  );
}
