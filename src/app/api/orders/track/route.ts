import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { body, HttpError, ok, rateLimit, route } from "@/lib/api";

export const POST = route(async (req: Request) => {
  rateLimit(req, "track", 10, 10 * 60_000);
  const { number, phone } = await body(req, z.object({ number: z.string().trim().max(20), phone: z.string().trim().max(20) }));
  const db = await getDb();
  const order = await db.query.orders.findFirst({ where: eq(schema.orders.number, number.toUpperCase()) });
  const digits = (s: string) => s.replace(/\D/g, "").slice(-10);
  if (!order || digits(order.phone) !== digits(phone)) throw new HttpError(404, "We could not find an order with those details");
  return ok({ number: order.number, token: order.accessToken });
});
