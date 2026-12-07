import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "./schema";
import { slugify } from "../lib/slug";

type DB = NodePgDatabase<typeof schema>;

/**
 * Starting catalog, carried over from the original static site.
 * Prices and stock are SAMPLE values: the dashboard shows a reminder until the owner edits them.
 */
const CATEGORIES = [
  { name: "Men's Watches", slug: "mens-watches", image: "/images/kc-25.jpg", description: "Statement timepieces in gold, steel and two-tone finishes." },
  { name: "Ladies' Watches", slug: "ladies-watches", image: "/images/kc-13.jpg", description: "Elegant pieces in rose gold, pink and black." },
  { name: "Digital Watches", slug: "digital-watches", image: "/images/kc-11.jpg", description: "Clean, modern digital designs." },
  { name: "Perfumes", slug: "perfumes", image: "/images/kc-00.jpg", description: "Signature fragrances, presented gift-ready." },
];

type SeedProduct = { cat: string; name: string; image: string; price: number; sale?: number; color?: [string, string]; featured?: boolean; limited?: boolean };
const PRODUCTS: SeedProduct[] = [
  { cat: "perfumes", name: "Rose Blush Eau de Parfum", image: "kc-00.jpg", price: 4500, featured: true },
  { cat: "perfumes", name: "Marine White Eau de Parfum", image: "kc-01.jpg", price: 4500, sale: 3900 },
  { cat: "perfumes", name: "Signature Black Gift Edition", image: "kc-02.jpg", price: 5500, featured: true },
  { cat: "mens-watches", name: "Gold Day-Date Classic", image: "kc-25.jpg", price: 18500, color: ["Gold", "#c9a24b"], featured: true },
  { cat: "mens-watches", name: "Gold & Black Jubilee", image: "kc-24.jpg", price: 16500, color: ["Gold / Black", "#1b1813"] },
  { cat: "mens-watches", name: "Gold Skeleton Automatic Style", image: "kc-22.jpg", price: 17500, color: ["Two-tone", "#c9a24b"], featured: true, limited: true },
  { cat: "mens-watches", name: "Rose Gold Diver", image: "kc-16.jpg", price: 15500, color: ["Rose Gold", "#b76e57"] },
  { cat: "mens-watches", name: "Two-Tone Silver & Gold", image: "kc-23.jpg", price: 14500, color: ["Two-tone", "#c0c0c0"] },
  { cat: "mens-watches", name: "Silver Classic Dial", image: "kc-21.jpg", price: 12500, color: ["Silver", "#c0c0c0"] },
  { cat: "mens-watches", name: "Silver Skeleton Edition", image: "kc-26.jpg", price: 15500, color: ["Silver", "#c0c0c0"], featured: true, limited: true },
  { cat: "mens-watches", name: "Black & Yellow Chronograph", image: "kc-18.jpg", price: 11500, sale: 9900, color: ["Black / Yellow", "#e0b400"] },
  { cat: "mens-watches", name: "Black & Yellow Sport", image: "kc-20.jpg", price: 9500, color: ["Black / Yellow", "#e0b400"] },
  { cat: "mens-watches", name: "Square White Edition", image: "kc-14.jpg", price: 8500, color: ["White", "#f4f4f4"] },
  { cat: "mens-watches", name: "Square Black Edition", image: "kc-15.jpg", price: 8500, color: ["Black", "#111111"] },
  { cat: "mens-watches", name: "Square Steel Classic", image: "kc-19.jpg", price: 9500, color: ["Steel", "#a8a9ad"] },
  { cat: "mens-watches", name: "Rectangular Classic", image: "kc-09.jpg", price: 8500, color: ["Two-tone", "#c9a24b"] },
  { cat: "mens-watches", name: "Gold Luxury Timepiece", image: "kc-27.jpg", price: 19500, color: ["Gold", "#c9a24b"], featured: true, limited: true },
  { cat: "mens-watches", name: "Four-Piece Steel Collection", image: "kc-17.jpg", price: 9500 },
  { cat: "ladies-watches", name: "Oval Ladies - Rose Pink", image: "kc-08.jpg", price: 6500, color: ["Rose Pink", "#e8a3b5"], featured: true },
  { cat: "ladies-watches", name: "Oval Ladies Diamond - Rose Gold", image: "kc-13.jpg", price: 8500, color: ["Rose Gold", "#b76e57"], featured: true },
  { cat: "ladies-watches", name: "Ladies Diamond - Black Edition", image: "kc-07.jpg", price: 8500, color: ["Black", "#111111"] },
  { cat: "ladies-watches", name: "Oval Ladies - Rose Gold & Black", image: "kc-10.jpg", price: 7500, sale: 6500, color: ["Rose Gold / Black", "#b76e57"] },
  { cat: "ladies-watches", name: "Ladies Four-Colour Collection", image: "kc-05.jpg", price: 6500 },
  { cat: "digital-watches", name: "Square Digital Classic", image: "kc-11.jpg", price: 4500, color: ["Black", "#111111"] },
  { cat: "digital-watches", name: "Digital Duo - White & Navy", image: "kc-12.jpg", price: 4500, sale: 3900, color: ["White / Navy", "#1f2a44"] },
];

function describe(p: SeedProduct): string {
  if (p.cat === "perfumes") return `${p.name}, a signature fragrance from Karan Collection. Presented gift-ready, making it an easy choice for yourself or someone special.`;
  return `${p.name} from Karan Collection. Presented in a gift box with a certificate card. Message us on WhatsApp if you would like more photos or details before ordering.`;
}

export async function seedIfEmpty(db: DB) {
  const [{ n: userCount }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.users);
  if (userCount === 0) {
    const email = (process.env.ADMIN_EMAIL || "admin@karancollection.local").toLowerCase();
    const generated = !process.env.ADMIN_PASSWORD;
    const password = process.env.ADMIN_PASSWORD || crypto.randomBytes(9).toString("base64url");
    await db.insert(schema.users).values({
      name: "Store Owner", email, role: "owner", passwordHash: await bcrypt.hash(password, 12),
    });
    console.log(`\n[karan-collection] Owner account created: ${email}` + (generated ? `  password: ${password}  (change it in Admin > Account)` : " (password from ADMIN_PASSWORD)") + "\n");
  }

  const [{ n: catCount }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.categories);
  if (catCount > 0) return;

  const cats = await db.insert(schema.categories)
    .values(CATEGORIES.map((c, i) => ({ ...c, sortOrder: i })))
    .returning();
  const catId = Object.fromEntries(cats.map(c => [c.slug, c.id]));

  const created = await db.insert(schema.products).values(PRODUCTS.map(p => ({
    name: p.name,
    slug: slugify(p.name),
    description: describe(p),
    categoryId: catId[p.cat],
    price: p.price,
    salePrice: p.sale ?? null,
    limited: !!p.limited,
    specs: p.cat === "perfumes"
      ? [{ label: "Type", value: "Eau de Parfum" }, { label: "Presentation", value: "Gift-ready box" }]
      : [{ label: "Category", value: CATEGORIES.find(c => c.slug === p.cat)!.name }, { label: "Presentation", value: "Gift box with certificate card" }],
    images: [`/images/${p.image}`],
    colors: p.color ? [{ name: p.color[0], hex: p.color[1] }] : [],
    sizes: [],
    stock: 5,
    featured: !!p.featured,
  }))).returning({ id: schema.products.id, stock: schema.products.stock });

  await db.insert(schema.inventoryLogs).values(created.map(p => ({
    productId: p.id, change: p.stock, stockAfter: p.stock, reason: "created", userName: "Setup",
  })));

  await db.insert(schema.banners).values([
    { placement: "hero", title: "Timeless luxury, curated for you", subtitle: "Statement timepieces and signature fragrances, presented gift-ready.", image: "/images/kc-25.jpg", link: "/shop", ctaLabel: "Shop the Collection", sortOrder: 0 },
    { placement: "hero", title: "Crafted to be noticed", subtitle: "Skeleton dials, two-tone steel and gold finishes.", image: "/images/kc-22.jpg", link: "/shop?category=mens-watches", ctaLabel: "Men's Watches", sortOrder: 1 },
    { placement: "hero", title: "Signature fragrances", subtitle: "Gift-ready perfumes for every occasion.", image: "/images/kc-00.jpg", link: "/shop?category=perfumes", ctaLabel: "Shop Perfumes", sortOrder: 2 },
    { placement: "promo", title: "Team & custom volleyball shirts", subtitle: "Share your sizes, colours and names or numbers, and we will take it from there.", image: "/images/kc-06.jpg", link: "whatsapp", ctaLabel: "Enquire on WhatsApp", sortOrder: 0 },
    ...["kc-27.jpg", "kc-01.jpg", "kc-16.jpg", "kc-13.jpg", "kc-02.jpg", "kc-26.jpg"].map((img, i) => ({
      placement: "instagram" as const, image: `/images/${img}`, link: "", sortOrder: i,
    })),
  ]);

  await db.insert(schema.settings).values({ key: "setup", value: { samplePriceIds: created.map(c => c.id) } })
    .onConflictDoNothing();
}
