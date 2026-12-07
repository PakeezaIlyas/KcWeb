import { getProductsByIds, searchProducts } from "@/lib/catalog";
import { ok, route } from "@/lib/api";

export const GET = route(async (req: Request) => {
  const u = new URL(req.url);
  const ids = (u.searchParams.get("ids") || "").split(",").map(Number).filter(n => Number.isInteger(n) && n > 0).slice(0, 50);
  if (ids.length) return ok({ products: await getProductsByIds(ids) });
  const limit = Math.min(48, Number(u.searchParams.get("limit")) || 24);
  const products = await searchProducts({ q: u.searchParams.get("q") || undefined, category: u.searchParams.get("category") || undefined }, limit);
  return ok({ products });
});
