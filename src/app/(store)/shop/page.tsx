import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import clsx from "clsx";
import { getCategories, searchProducts } from "@/lib/catalog";
import { ProductGrid } from "@/components/store/ProductCard";
import { ShopControls } from "@/components/shop/ShopControls";
import { Reveal } from "@/components/ui/Reveal";

export const dynamic = "force-dynamic";
type SP = Promise<Record<string, string | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const sp = await searchParams;
  const cats = await getCategories();
  const cat = cats.find(c => c.slug === sp.category);
  return { title: cat ? cat.name : sp.q ? `Search: ${sp.q}` : "Shop All", description: cat?.description || "Luxury watches, perfumes and more from Karan Collection." };
}

export default async function ShopPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const categories = await getCategories();
  const cat = categories.find(c => c.slug === sp.category);
  const products = await searchProducts({
    category: sp.category, q: sp.q, sort: sp.sort, sale: !!sp.sale, limited: !!sp.limited, inStock: !!sp.stock,
    min: Number(sp.min) || undefined, max: Number(sp.max) || undefined,
  });
  const title = sp.q ? `“${sp.q}”` : cat ? cat.name : sp.sale ? "Flash Sale" : sp.limited ? "Limited Edition" : "The Collection";
  const qs = (category?: string) => {
    const p = new URLSearchParams();
    if (category) p.set("category", category);
    for (const k of ["sort", "sale", "limited", "stock", "min", "max"]) if (sp[k]) p.set(k, sp[k]!);
    const s = p.toString();
    return s ? `/shop?${s}` : "/shop";
  };

  return (
    <div className="pt-[84px]">
      <section className="relative overflow-hidden bg-beige/70">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-gold/20 blur-3xl" />
        <div className="container-lux relative py-16 md:py-24">
          <Reveal>
            <p className="eyebrow">{sp.q ? "Search results" : "Shop"}</p>
            <h1 className="mt-4 font-display text-5xl md:text-7xl">{title}</h1>
            {cat?.description && <p className="mt-5 max-w-xl text-stone">{cat.description}</p>}
          </Reveal>
        </div>
      </section>

      <div className="sticky top-[68px] z-30 border-b border-line bg-ivory/85 backdrop-blur-xl">
        <nav className="container-lux no-scrollbar flex gap-2 overflow-x-auto py-4" aria-label="Categories">
          {[{ name: "All", slug: undefined as string | undefined }, ...categories].map(c => (
            <Link key={c.name} href={qs(c.slug)} scroll={false}
              className={clsx("shrink-0 rounded-full px-5 py-2.5 text-[12px] uppercase tracking-[0.16em] transition",
                (sp.category || undefined) === c.slug ? "bg-ink text-white" : "text-stone hover:bg-ink/5 hover:text-ink")}>
              {c.name}
            </Link>
          ))}
        </nav>
      </div>

      <section className="container-lux py-12 md:py-16">
        <Suspense><ShopControls total={products.length} /></Suspense>
        <div className="mt-10">
          {products.length ? <ProductGrid products={products} /> : (
            <div className="flex flex-col items-center gap-4 rounded-[28px] border border-dashed border-line py-24 text-center">
              <p className="font-display text-3xl">No pieces found</p>
              <p className="text-stone">Try another category or clear the filters.</p>
              <Link href="/shop" className="link-underline text-sm uppercase tracking-[0.2em]">View everything</Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
