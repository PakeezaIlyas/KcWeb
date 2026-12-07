import { z } from "zod";
import { body, checkOrigin, ok, rateLimit, route } from "@/lib/api";
import { cancelByCustomer } from "@/lib/orders";

export const POST = route<{ params: Promise<{ number: string }> }>(async (req, ctx) => {
  checkOrigin(req);
  rateLimit(req, "cancel", 10, 60_000);
  const { token } = await body(req, z.object({ token: z.string().min(10).max(80) }));
  await cancelByCustomer((await ctx.params).number, token);
  return ok();
});
