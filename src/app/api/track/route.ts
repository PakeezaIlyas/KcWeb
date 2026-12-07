import { z } from "zod";
import { getDb, schema } from "@/db";
import { ok, rateLimit, route } from "@/lib/api";

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse/i;

export const POST = route(async (req: Request) => {
  rateLimit(req, "track-view", 120, 60_000);
  if (BOT.test(req.headers.get("user-agent") || "")) return ok();
  const parsed = z.object({ path: z.string().max(300).startsWith("/"), visitorId: z.string().min(8).max(64) }).safeParse(await req.json().catch(() => null));
  if (!parsed.success || parsed.data.path.startsWith("/admin")) return ok();
  const db = await getDb();
  await db.insert(schema.pageViews).values({ path: parsed.data.path.split("?")[0], visitorId: parsed.data.visitorId });
  return ok();
});
