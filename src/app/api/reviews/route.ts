import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { body, checkOrigin, HttpError, ok, rateLimit, route } from "@/lib/api";
import { notify } from "@/lib/notify";

export const POST = route(async (req: Request) => {
  checkOrigin(req);
  rateLimit(req, "review", 5, 60 * 60_000);
  const input = await body(req, z.object({
    productId: z.number().int().positive(),
    rating: z.number().int().min(1).max(5),
    name: z.string().trim().min(2).max(60),
    title: z.string().trim().max(100).optional().default(""),
    body: z.string().trim().min(10).max(1500),
  }));
  const db = await getDb();
  const product = await db.query.products.findFirst({ where: and(eq(schema.products.id, input.productId), eq(schema.products.visible, true)) });
  if (!product) throw new HttpError(404, "Product not found");
  await db.insert(schema.reviews).values({ ...input, status: "pending" });
  await notify("review", `New review for ${product.name}`, `${input.rating}★ by ${input.name}`, "/admin/reviews");
  return ok();
});
