import type { MetadataRoute } from "next";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = process.env.SITE_URL || "http://localhost:3000";
  const db = await getDb();
  const [products, cats] = await Promise.all([
    db.select({ slug: schema.products.slug, updatedAt: schema.products.updatedAt }).from(schema.products).where(eq(schema.products.visible, true)),
    db.select({ slug: schema.categories.slug }).from(schema.categories).where(eq(schema.categories.visible, true)),
  ]);
  return [
    { url: `${site}/`, changeFrequency: "daily", priority: 1 },
    { url: `${site}/shop`, changeFrequency: "daily", priority: 0.9 },
    ...cats.map(c => ({ url: `${site}/shop?category=${c.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...products.map(p => ({ url: `${site}/product/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.7 })),
    { url: `${site}/help`, changeFrequency: "monthly", priority: 0.3 },
  ];
}
