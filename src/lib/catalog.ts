import "server-only";
import { and, asc, desc, eq, gte, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { Product } from "@/db/schema";
import { effectivePrice, isNew } from "./format";

export type CardProduct = {
  id: number; name: string; slug: string; description: string; price: number; salePrice: number | null;
  images: string[]; stock: number; isNew: boolean; limited: boolean; category: string; categorySlug: string;
  sizes: string[]; colors: { name: string; hex: string }[]; rating: number; reviewCount: number;
};

async function ratings(ids: number[]) {
  if (!ids.length) return new Map<number, { avg: number; count: number }>();
  const db = await getDb();
  const rows = await db.select({
    productId: schema.reviews.productId,
    avg: sql<number>`avg(${schema.reviews.rating})::float`,
    count: sql<number>`count(*)::int`,
  }).from(schema.reviews)
    .where(and(inArray(schema.reviews.productId, ids), eq(schema.reviews.status, "approved")))
    .groupBy(schema.reviews.productId);
  return new Map(rows.map(r => [r.productId, { avg: r.avg, count: r.count }]));
}

export async function toCards(rows: Product[]): Promise<CardProduct[]> {
  const db = await getDb();
  const cats = await db.select().from(schema.categories);
  const catMap = new Map(cats.map(c => [c.id, c]));
  const r = await ratings(rows.map(p => p.id));
  return rows.map(p => ({
    id: p.id, name: p.name, slug: p.slug, description: p.description, price: p.price, salePrice: p.salePrice,
    images: p.images, stock: p.stock, isNew: isNew(p.createdAt), limited: p.limited,
    category: catMap.get(p.categoryId ?? -1)?.name ?? "", categorySlug: catMap.get(p.categoryId ?? -1)?.slug ?? "",
    sizes: p.sizes, colors: p.colors, rating: r.get(p.id)?.avg ?? 0, reviewCount: r.get(p.id)?.count ?? 0,
  }));
}

export async function getCategories(withHidden = false) {
  const db = await getDb();
  const rows = await db.select({
    id: schema.categories.id, name: schema.categories.name, slug: schema.categories.slug,
    description: schema.categories.description, image: schema.categories.image,
    sortOrder: schema.categories.sortOrder, visible: schema.categories.visible,
    count: sql<number>`(select count(*)::int from ${schema.products} p where p.category_id = ${schema.categories.id} and p.visible)`,
  }).from(schema.categories).orderBy(asc(schema.categories.sortOrder), asc(schema.categories.name));
  return withHidden ? rows : rows.filter(c => c.visible);
}

export type ShopQuery = { category?: string; q?: string; sort?: string; sale?: boolean; limited?: boolean; featured?: boolean; inStock?: boolean; min?: number; max?: number };

export async function searchProducts(query: ShopQuery, limit = 200): Promise<CardProduct[]> {
  const db = await getDb();
  const where: SQL[] = [eq(schema.products.visible, true)];
  if (query.category) {
    const cat = await db.query.categories.findFirst({ where: eq(schema.categories.slug, query.category) });
    if (!cat || !cat.visible) return [];
    where.push(eq(schema.products.categoryId, cat.id));
  }
  if (query.q?.trim()) {
    const term = `%${query.q.trim()}%`;
    where.push(or(ilike(schema.products.name, term), ilike(schema.products.description, term))!);
  }
  if (query.sale) where.push(sql`${schema.products.salePrice} is not null and ${schema.products.salePrice} < ${schema.products.price}`);
  if (query.limited) where.push(eq(schema.products.limited, true));
  if (query.featured) where.push(eq(schema.products.featured, true));
  if (query.inStock) where.push(sql`${schema.products.stock} > 0`);
  const price = sql`coalesce(nullif(least(${schema.products.salePrice}, ${schema.products.price}), 0), ${schema.products.price})`;
  if (query.min) where.push(sql`${price} >= ${query.min}`);
  if (query.max) where.push(sql`${price} <= ${query.max}`);
  const order =
    query.sort === "price-asc" ? [asc(price)] :
    query.sort === "price-desc" ? [desc(price)] :
    query.sort === "name" ? [asc(schema.products.name)] :
    query.sort === "featured" ? [desc(schema.products.featured), desc(schema.products.createdAt)] :
    [desc(schema.products.createdAt), desc(schema.products.id)];
  const rows = await db.select().from(schema.products).where(and(...where)).orderBy(...order).limit(limit);
  return toCards(rows);
}

export async function getProductsByIds(ids: number[]) {
  if (!ids.length) return [];
  const db = await getDb();
  const rows = await db.select().from(schema.products).where(and(inArray(schema.products.id, ids), eq(schema.products.visible, true)));
  const cards = await toCards(rows);
  return ids.map(id => cards.find(c => c.id === id)).filter(Boolean) as CardProduct[];
}

export async function getBestSellers(limit = 8): Promise<CardProduct[]> {
  const db = await getDb();
  const since = new Date(Date.now() - 180 * 864e5);
  const orders = await db.select({ items: schema.orders.items }).from(schema.orders)
    .where(and(gte(schema.orders.createdAt, since), sql`${schema.orders.status} not in ('cancelled','refunded')`));
  const sold = new Map<number, number>();
  orders.forEach(o => o.items.forEach(i => sold.set(i.productId, (sold.get(i.productId) || 0) + i.quantity)));
  const ranked = [...sold.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id);
  let cards = await getProductsByIds(ranked.slice(0, limit));
  if (cards.length < limit) {
    // Not enough sales yet: fill with featured pieces so the section is never empty.
    const fill = await searchProducts({ featured: true, sort: "featured" }, limit * 2);
    cards = [...cards, ...fill.filter(f => !cards.some(c => c.id === f.id))].slice(0, limit);
  }
  return cards;
}

export async function getTrending(limit = 10): Promise<CardProduct[]> {
  const db = await getDb();
  const since = new Date(Date.now() - 14 * 864e5);
  const rows = await db.select({ path: schema.pageViews.path, n: sql<number>`count(*)::int` }).from(schema.pageViews)
    .where(and(gte(schema.pageViews.createdAt, since), sql`${schema.pageViews.path} like '/product/%'`))
    .groupBy(schema.pageViews.path).orderBy(desc(sql`count(*)`)).limit(limit * 2);
  const slugs = rows.map(r => r.path.replace("/product/", ""));
  let cards: CardProduct[] = [];
  if (slugs.length) {
    const products = await db.select().from(schema.products)
      .where(and(inArray(schema.products.slug, slugs), eq(schema.products.visible, true)));
    cards = (await toCards(products)).sort((a, b) => slugs.indexOf(a.slug) - slugs.indexOf(b.slug));
  }
  if (cards.length < limit) {
    const fill = await searchProducts({ sort: "featured" }, limit * 2);
    cards = [...cards, ...fill.filter(f => !cards.some(c => c.id === f.id))];
  }
  return cards.slice(0, limit);
}

export async function getProductPage(slug: string) {
  const db = await getDb();
  const product = await db.query.products.findFirst({ where: and(eq(schema.products.slug, slug), eq(schema.products.visible, true)) });
  if (!product) return null;
  const [card] = await toCards([product]);
  const reviews = await db.select().from(schema.reviews)
    .where(and(eq(schema.reviews.productId, product.id), eq(schema.reviews.status, "approved")))
    .orderBy(desc(schema.reviews.createdAt)).limit(50);
  const relatedRows = await db.select().from(schema.products).where(and(
    eq(schema.products.visible, true),
    product.categoryId ? eq(schema.products.categoryId, product.categoryId) : sql`true`,
    sql`${schema.products.id} <> ${product.id}`,
  )).orderBy(desc(schema.products.featured), desc(schema.products.createdAt)).limit(10);
  return { product, card, reviews, related: await toCards(relatedRows), lowStock: product.stock > 0 && product.stock <= product.lowStockThreshold };
}

export async function getBanners(placement: "hero" | "promo" | "instagram") {
  const db = await getDb();
  return db.select().from(schema.banners)
    .where(and(eq(schema.banners.placement, placement), eq(schema.banners.active, true)))
    .orderBy(asc(schema.banners.sortOrder), asc(schema.banners.id));
}

export async function getLatestReviews(limit = 9) {
  const db = await getDb();
  return db.select({
    id: schema.reviews.id, name: schema.reviews.name, rating: schema.reviews.rating, title: schema.reviews.title,
    body: schema.reviews.body, createdAt: schema.reviews.createdAt, product: schema.products.name, slug: schema.products.slug,
    image: sql<string>`${schema.products.images}->>0`,
  }).from(schema.reviews)
    .innerJoin(schema.products, eq(schema.products.id, schema.reviews.productId))
    .where(and(eq(schema.reviews.status, "approved"), eq(schema.products.visible, true)))
    .orderBy(desc(schema.reviews.rating), desc(schema.reviews.createdAt)).limit(limit);
}

export const priceOf = effectivePrice;
