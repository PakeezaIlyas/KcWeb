import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Gift, ShieldCheck, Truck, MessageCircle } from "lucide-react";
import { getBanners, getBestSellers, getCategories, getLatestReviews, getTrending, searchProducts } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { Hero } from "@/components/home/Hero";
import { Marquee } from "@/components/home/Marquee";
import { ProductCarousel } from "@/components/home/Carousel";
import { Countdown } from "@/components/home/Countdown";
import { ParallaxImage } from "@/components/home/Parallax";
import { ProductGrid } from "@/components/store/ProductCard";
import { NewsletterForm } from "@/components/store/Newsletter";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { Price } from "@/components/ui/Price";
import { Stars } from "@/components/ui/Stars";
import { InstagramIcon } from "@/components/ui/Social";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

function SectionHead({ eyebrow, title, link, linkLabel = "View all", light }: { eyebrow: string; title: React.ReactNode; link?: string; linkLabel?: string; light?: boolean }) {
  return (
    <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-6 md:mb-16">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className={`section-title mt-4 ${light ? "text-white" : ""}`}>{title}</h2>
      </div>
      {link && (
        <Link href={link} className={`group flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.2em] ${light ? "text-white" : ""}`}>
          <span className="link-underline">{linkLabel}</span>
          <ArrowUpRight size={16} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      )}
    </Reveal>
  );
}

export default async function HomePage() {
  const [settings, heroes, promos, insta, categories, featured, newest, onSale, limited, best, trending, reviews] = await Promise.all([
    getSettings(), getBanners("hero"), getBanners("promo"), getBanners("instagram"), getCategories(),
    searchProducts({ featured: true, sort: "featured" }, 8), searchProducts({ sort: "newest" }, 10),
    searchProducts({ sale: true, inStock: true }, 8), searchProducts({ limited: true }, 4),
    getBestSellers(4), getTrending(10), getLatestReviews(6),
  ]);
  const fs = settings.flashSale;
  const saleEnds = fs.endsAt && new Date(fs.endsAt).getTime() > Date.now() ? fs.endsAt : "";
  const igHref = settings.store.instagram ? (settings.store.instagram.startsWith("http") ? settings.store.instagram : `https://instagram.com/${settings.store.instagram.replace("@", "")}`) : "/shop";
  const totalPieces = categories.reduce((s, c) => s + c.count, 0);

  return (
    <>
      <Hero slides={heroes} whatsapp={settings.store.whatsapp} />
      <Marquee items={settings.store.announcement.split("·").map(s => s.trim()).filter(Boolean).concat(["Luxury watches", "Signature perfumes", "Custom volleyball shirts"])} />

      {/* Trust */}
      <section className="container-lux py-16">
        <Stagger className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Gift, t: "Gift-ready packaging", d: "Every piece arrives presentation-boxed" },
            { icon: ShieldCheck, t: "Certificate card", d: "Included with every timepiece" },
            { icon: Truck, t: "Cash on delivery", d: settings.shipping.freeOver ? `Free shipping over Rs. ${settings.shipping.freeOver.toLocaleString()}` : "Pay when your order arrives" },
            { icon: MessageCircle, t: "Personal service", d: "Order or ask on WhatsApp anytime" },
          ].map(({ icon: Icon, t, d }) => (
            <StaggerItem key={t} className="flex h-full items-center gap-5 rounded-[22px] border border-line bg-white p-6 transition duration-500 hover:-translate-y-1 hover:shadow-soft">
              <span className="grid h-14 w-14 shrink-0 animate-float place-items-center rounded-full bg-beige text-gold-dark"><Icon size={22} strokeWidth={1.4} /></span>
              <div><p className="font-display text-lg">{t}</p><p className="text-sm text-stone">{d}</p></div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Categories - bento */}
      {categories.length > 0 && (
        <section className="container-lux py-16 md:py-24">
          <SectionHead eyebrow="Shop by Category" title={<>Find your <em className="text-gold-dark">signature</em></>} link="/shop" linkLabel="All pieces" />
          <Stagger className="grid auto-rows-[260px] grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[300px]">
            {categories.slice(0, 5).map((c, i) => (
              <StaggerItem key={c.id} className={i === 0 ? "md:row-span-2 lg:col-span-2" : i === 1 ? "lg:col-span-2" : ""}>
                <Link href={`/shop?category=${c.slug}`} className="group relative block h-full overflow-hidden rounded-[26px] bg-ink">
                  {c.image && <Image src={c.image} alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover opacity-90 transition duration-[1600ms] ease-[var(--ease-lux)] group-hover:scale-110 group-hover:opacity-100" />}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-7 text-white">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.3em] text-gold-light">{c.count} pieces</p>
                      <p className={`mt-2 font-display leading-none ${i === 0 ? "text-4xl md:text-5xl" : "text-3xl"}`}>{c.name}</p>
                    </div>
                    <span className="glass grid h-12 w-12 shrink-0 place-items-center rounded-full !bg-white/15 transition duration-500 group-hover:rotate-45 group-hover:!bg-gold group-hover:text-ink">
                      <ArrowUpRight size={18} />
                    </span>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      {/* Featured collection */}
      {featured.length > 0 && (
        <section className="bg-white py-20 md:py-28">
          <div className="container-lux">
            <SectionHead eyebrow="Featured Collection" title="Chosen for you" link="/shop?sort=featured" />
            <ProductGrid products={featured} />
          </div>
        </section>
      )}

      {/* Flash sale */}
      {fs.enabled && onSale.length > 0 && (
        <section className="container-lux py-20 md:py-28">
          <div className="relative grid overflow-hidden rounded-[34px] bg-ink text-white lg:grid-cols-[0.9fr_1.1fr]">
            <div className="pointer-events-none absolute -left-20 -top-20 h-80 w-80 rounded-full bg-gold/20 blur-3xl" />
            <Reveal className="relative flex flex-col justify-center gap-7 p-10 md:p-14">
              <p className="eyebrow !text-gold-light">Limited-time prices</p>
              <h2 className="section-title">{fs.title || "Flash Sale"}</h2>
              <p className="max-w-md text-white/65">Selected pieces at special prices{saleEnds ? ", until the timer runs out" : ", while stock lasts"}.</p>
              {saleEnds && <Countdown endsAt={saleEnds} />}
              <div><ButtonLink href="/shop?sale=1" variant="gold">Shop the sale</ButtonLink></div>
            </Reveal>
            <div className="relative grid grid-cols-2 gap-4 p-6 md:p-10">
              {onSale.slice(0, 2).map((p, i) => (
                <Reveal key={p.id} delay={i * 0.12}>
                  <Link href={`/product/${p.slug}`} className="group block">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] bg-ink-soft">
                      <Image src={p.images[0]} alt={p.name} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition duration-[1400ms] group-hover:scale-105" />
                      <span className="absolute left-4 top-4 rounded-full bg-[#b3362f] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]">Sale</span>
                    </div>
                    <p className="mt-4 line-clamp-1 font-display text-lg">{p.name}</p>
                    <Price price={p.price} salePrice={p.salePrice} className="[&>span:first-child]:!text-gold-light" />
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* New arrivals */}
      {newest.length > 0 && (
        <section className="overflow-hidden bg-beige/60 py-20 md:py-28">
          <div className="container-lux">
            <SectionHead eyebrow="New Arrivals" title={<>Just <em className="text-gold-dark">landed</em></>} link="/shop?sort=newest" />
            <ProductCarousel products={newest} />
          </div>
        </section>
      )}

      {/* Limited edition */}
      {limited.length > 0 && (
        <section className="container-lux grid items-center gap-12 py-20 md:py-28 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <ParallaxImage src={limited[0].images[0]} alt={limited[0].name} className="aspect-[4/5] rounded-[30px] shadow-lift" />
          </Reveal>
          <div>
            <Reveal>
              <p className="eyebrow">Limited Edition</p>
              <h2 className="section-title mt-4">Rare pieces, <em className="text-gold-dark">few made</em></h2>
              <p className="mt-6 max-w-lg text-stone">Our most exclusive timepieces, available in small numbers. Once they are gone, they are gone.</p>
            </Reveal>
            <Stagger className="mt-10 flex flex-col">
              {limited.map((p, i) => (
                <StaggerItem key={p.id}>
                  <Link href={`/product/${p.slug}`} className="group grid grid-cols-[auto_72px_1fr_auto] items-center gap-5 border-b border-line py-5">
                    <span className="font-display text-sm text-gold-dark">{String(i + 1).padStart(2, "0")}</span>
                    <span className="relative aspect-square overflow-hidden rounded-xl bg-beige">
                      <Image src={p.images[0]} alt="" fill sizes="72px" className="object-cover transition duration-700 group-hover:scale-110" />
                    </span>
                    <span>
                      <span className="block font-display text-xl transition group-hover:text-gold-dark">{p.name}</span>
                      <span className="text-xs text-stone">{p.stock > 0 ? `${p.stock} available` : "Sold out"}</span>
                    </span>
                    <Price price={p.price} salePrice={p.salePrice} />
                  </Link>
                </StaggerItem>
              ))}
            </Stagger>
            <Reveal className="mt-10"><ButtonLink href="/shop?limited=1" variant="dark">View limited edition</ButtonLink></Reveal>
          </div>
        </section>
      )}

      {/* Best sellers */}
      {best.length > 0 && (
        <section className="bg-white py-20 md:py-28">
          <div className="container-lux">
            <SectionHead eyebrow="Best Sellers" title="Most loved pieces" link="/shop?sort=featured" />
            <ProductGrid products={best} ranked />
          </div>
        </section>
      )}

      {/* Trending */}
      {trending.length > 0 && (
        <section className="overflow-hidden py-20 md:py-28">
          <div className="container-lux">
            <SectionHead eyebrow="Trending Now" title={<>What everyone is <em className="text-gold-dark">viewing</em></>} />
            <ProductCarousel products={trending} />
          </div>
        </section>
      )}

      {/* Brand story */}
      <section id="story" className="relative overflow-hidden bg-ink py-24 text-white md:py-32">
        <div className="container-lux grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-24">
          <Reveal className="relative">
            <ParallaxImage src="/images/kc-06.jpg" alt="Karan with the collection" className="aspect-[4/5] rounded-[30px] lg:aspect-[5/6]" />
            <div className="glass absolute -bottom-6 right-6 hidden rounded-[22px] !border-white/15 !bg-white/10 p-6 md:block">
              <Image src="/images/karan-logo-sm.png" alt="" width={420} height={231} className="h-16 w-auto" />
            </div>
          </Reveal>
          <div>
            <Reveal>
              <p className="eyebrow !text-gold-light">Brand Story</p>
              <h2 className="section-title mt-4">{settings.story.title}</h2>
              <p className="mt-7 whitespace-pre-line text-lg leading-relaxed text-white/70">{settings.story.body}</p>
            </Reveal>
            <Stagger className="mt-12 grid grid-cols-3 gap-6 border-t border-white/10 pt-10">
              {[[String(totalPieces), "Pieces"], [String(categories.length), "Categories"], ["100%", "Gift-ready"]].map(([n, l]) => (
                <StaggerItem key={l}>
                  <p className="font-display text-4xl text-gold-light md:text-5xl">{n}</p>
                  <p className="mt-2 text-[11px] uppercase tracking-[0.24em] text-white/50">{l}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
      </section>

      {/* Promotional banners */}
      {promos.map(b => (
        <section key={b.id} className="container-lux py-20 md:py-24">
          <Reveal>
            <div className="relative grid min-h-[440px] overflow-hidden rounded-[34px] bg-beige md:grid-cols-2">
              <div className="relative z-10 flex flex-col justify-center gap-6 p-10 md:p-16">
                <p className="eyebrow">Made for your team</p>
                <h2 className="section-title">{b.title}</h2>
                {b.subtitle && <p className="max-w-md text-stone">{b.subtitle}</p>}
                <div><ButtonLink href={b.link === "whatsapp" ? `https://wa.me/${settings.store.whatsapp}?text=${encodeURIComponent(`Assalam o Alaikum! I would like to enquire about: ${b.title}`)}` : b.link || "/shop"} variant="dark">{b.ctaLabel || "Discover"}</ButtonLink></div>
              </div>
              <div className="relative min-h-[320px]">
                <Image src={b.image} alt={b.title} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
              </div>
            </div>
          </Reveal>
        </section>
      ))}

      {/* Reviews */}
      {reviews.length > 0 && (
        <section className="bg-beige/60 py-20 md:py-28">
          <div className="container-lux">
            <SectionHead eyebrow="Customer Reviews" title={<>Words from our <em className="text-gold-dark">clients</em></>} />
            <Stagger className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map(r => (
                <StaggerItem key={r.id} className="flex h-full flex-col rounded-[24px] border border-white bg-white/70 p-8 shadow-soft backdrop-blur transition duration-500 hover:-translate-y-1.5 hover:shadow-lift">
                  <Stars value={r.rating} size={16} />
                  {r.title && <p className="mt-5 font-display text-xl">{r.title}</p>}
                  <p className="mt-3 flex-1 leading-relaxed text-stone">“{r.body}”</p>
                  <div className="mt-7 flex items-center gap-4 border-t border-line pt-5">
                    <span className="relative h-12 w-12 overflow-hidden rounded-full bg-beige">{r.image && <Image src={r.image} alt="" fill sizes="48px" className="object-cover" />}</span>
                    <div className="text-sm">
                      <p className="font-medium">{r.name}</p>
                      <Link href={`/product/${r.slug}`} className="text-stone hover:text-ink">{r.product} · {formatDate(r.createdAt)}</Link>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}

      {/* Instagram */}
      {insta.length > 0 && (
        <section className="container-lux py-20 md:py-28">
          <SectionHead eyebrow="Instagram" title={settings.store.instagram ? `@${settings.store.instagram.replace(/^@|https?:\/\/(www\.)?instagram\.com\//g, "").replace(/\/$/, "")}` : "As seen on our feed"} link={igHref} linkLabel={settings.store.instagram ? "Follow us" : "Shop the looks"} />
          <Stagger className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {insta.slice(0, 12).map(b => (
              <StaggerItem key={b.id}>
                <a href={b.link || igHref} target={(b.link || igHref).startsWith("http") ? "_blank" : undefined} rel="noopener"
                  className="group relative block aspect-square overflow-hidden rounded-[20px] bg-beige">
                  <Image src={b.image} alt={b.title || "Instagram post"} fill sizes="(min-width:1024px) 16vw, 50vw" className="object-cover transition duration-1000 group-hover:scale-110" />
                  <span className="absolute inset-0 grid place-items-center bg-ink/0 text-white opacity-0 transition duration-500 group-hover:bg-ink/40 group-hover:opacity-100">
                    <InstagramIcon size={28} />
                  </span>
                </a>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      {/* Newsletter */}
      <section className="relative overflow-hidden bg-beige py-24 md:py-32">
        <div className="pointer-events-none absolute -left-24 top-0 h-80 w-80 rounded-full bg-gold/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-white/70 blur-3xl" />
        <Reveal className="container-lux relative">
          <div className="glass mx-auto flex max-w-3xl flex-col items-center rounded-[34px] px-8 py-14 text-center shadow-soft md:px-16">
            <p className="eyebrow">Newsletter</p>
            <h2 className="section-title mt-4">Join the inner circle</h2>
            <p className="mt-5 max-w-md text-stone">Be first to hear about new arrivals, limited editions and private offers.</p>
            <div className="mt-9 w-full max-w-md"><NewsletterForm /></div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
