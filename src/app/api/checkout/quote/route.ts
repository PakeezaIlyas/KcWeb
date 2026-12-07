import { body, ok, rateLimit, route } from "@/lib/api";
import { priceCart } from "@/lib/orders";
import { quoteSchema } from "../schemas";

export const POST = route(async (req: Request) => {
  rateLimit(req, "quote", 120, 60_000);
  const input = await body(req, quoteSchema);
  const q = await priceCart(input.items, input.couponCode, input.city);
  return ok({ subtotal: q.subtotal, discount: q.discount, shipping: q.shipping, total: q.total, problems: q.problems, couponError: q.couponError });
});
