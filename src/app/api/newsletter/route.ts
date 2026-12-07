import { z } from "zod";
import { getDb, schema } from "@/db";
import { body, checkOrigin, ok, rateLimit, route } from "@/lib/api";

export const POST = route(async (req: Request) => {
  checkOrigin(req);
  rateLimit(req, "newsletter", 5, 60 * 60_000);
  const { email } = await body(req, z.object({ email: z.string().trim().toLowerCase().email().max(200) }));
  const db = await getDb();
  await db.insert(schema.subscribers).values({ email }).onConflictDoNothing();
  return ok();
});
