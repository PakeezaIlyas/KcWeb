import { z } from "zod";
import { body, ok, requireApi, route } from "@/lib/api";
import { adjustStock } from "@/lib/orders";

export const POST = route(async (req: Request) => {
  const s = await requireApi(req, "inventory.edit");
  const { productId, change, reason } = await body(req, z.object({
    productId: z.number().int().positive(), change: z.number().int().min(-100000).max(100000).refine(n => n !== 0),
    reason: z.enum(["restock", "adjustment", "damaged", "returned"]),
  }));
  const p = await adjustStock(productId, change, reason, s.user.name);
  return ok({ stock: p.stock });
});
