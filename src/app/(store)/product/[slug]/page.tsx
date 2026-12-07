import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductPage } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { effectivePrice } from "@/lib/format";
import { Gallery } from "@/components/product/Gallery";
import { BuyBox } from "@/components/product/BuyBox";
import { Reviews } from "@/components/product/Reviews";
import { RecentlyViewed } from "@/components/product/RecentlyViewed";
import { ProductCarousel } from "@/components/home/Carousel";
import { Reveal } from "@/components/ui/Reveal";

export const dynamic = "force-dynamic";
type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const data = await getProductPage((await params).slug);
  if (!data) return { title: "Not found" };
  const { product: p } = data;
  return {
    title: p.name,
    description: p.description.slice(0, 160),
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { title: p.name, description: p.description.slice(0, 160), images: p.images.slice(0, 1) },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const [data, settings] = await Promise.all([getProductPage(slug), getSettings()]);
  if (!data) notFound();
  const { product: p, card, reviews, related } = data;
  const site = process.env.SITE_URL || "";
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description,
    image: p.images.map(i => (i.startsWith("http") ? i : `${site}${i}`)), sku: String(p.id), brand: { "@type": "Brand", name: "Karan Collection" },
    offers: { "@type": "Offer", priceCurrency: "PKR", price: effectivePrice(p), availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", url: `${site}/product/${p.slug}` },
    ...(card.reviewCount ? { aggregateRating: { "@type": "AggregateRating", ratingValue: card.rating.toFixed(1), reviewCount: card.reviewCount } } : {}),
  };

  return (
    <div className="pt-[84px]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav className="container-lux flex flex-wrap gap-2 py-6 text-xs uppercase tracking-[0.16em] text-stone" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-ink">Home</Link><span>/</span>
        <Link href="/shop" className="hover:text-ink">Shop</Link><span>/</span>
        {card.categorySlug && <><Link href={`/shop?category=${card.categorySlug}`} className="hover:text-ink">{card.category}</Link><span>/</span></>}
        <span className="text-ink">{p.name}</span>
      </nav>

      <section className="container-lux grid gap-12 pb-20 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
        <Reveal y={20}><Gallery images={p.images} alt={p.name} /></Reveal>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Reveal y={20} delay={0.1}>
            <BuyBox product={card} info={{
              specs: p.specs, shipping: settings.policies.shipping, returns: settings.policies.returns,
              sizeGuide: settings.policies.sizeGuide, deliveryTime: settings.shipping.deliveryTime, lowThreshold: p.lowStockThreshold,
            }} />
          </Reveal>
        </div>
      </section>

      <div className="border-t border-line bg-white py-20">
        <div className="container-lux">
          <Reviews productId={p.id} rating={card.rating} reviews={reviews.map(r => ({ ...r, createdAt: r.createdAt.toISOString() }))} />
        </div>
      </div>

      {related.length > 0 && (
        <section className="container-lux overflow-hidden py-20">
          <div className="mb-20 md:mb-12"><p className="eyebrow">You may also like</p><h2 className="section-title mt-4">Related pieces</h2></div>
          <ProductCarousel products={related} />
        </section>
      )}
      <RecentlyViewed excludeId={p.id} />
    </div>
  );
}
