import { z } from "zod";
import { and, eq, ne } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { body, ok, requireApi, route } from "@/lib/api";

/** Sign out one of your other sessions, or all of them: { id } | { others: true } */
export const DELETE = route(async (req: Request) => {
  const s = await requireApi(req, "dashboard");
  const d = await body(req, z.union([z.object({ others: z.literal(true) }), z.object({ id: z.string().min(1).max(100) })]));
  const db = await getDb();
  const mine = eq(schema.sessions.userId, s.user.id);
  if ("others" in d) await db.delete(schema.sessions).where(and(mine, ne(schema.sessions.id, s.sessionId)));
  else await db.delete(schema.sessions).where(and(mine, eq(schema.sessions.id, d.id), ne(schema.sessions.id, s.sessionId)));
  return ok();
});
