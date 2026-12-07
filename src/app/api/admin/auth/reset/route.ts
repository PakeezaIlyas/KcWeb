import { z } from "zod";
import bcrypt from "bcryptjs";
import { and, eq, gt, isNull } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { body, checkOrigin, HttpError, ok, rateLimit, route } from "@/lib/api";
import { sha256 } from "@/lib/auth";

export const POST = route(async (req: Request) => {
  checkOrigin(req);
  rateLimit(req, "reset", 10, 60 * 60_000);
  const { token, password } = await body(req, z.object({ token: z.string().min(20).max(100), password: z.string().min(10).max(200) }));
  const db = await getDb();
  const row = await db.query.passwordResets.findFirst({
    where: and(eq(schema.passwordResets.id, sha256(token)), gt(schema.passwordResets.expiresAt, new Date()), isNull(schema.passwordResets.usedAt)),
  });
  if (!row) throw new HttpError(400, "This link is invalid or has expired");
  await db.transaction(async tx => {
    await tx.update(schema.users).set({ passwordHash: await bcrypt.hash(password, 12) }).where(eq(schema.users.id, row.userId));
    await tx.update(schema.passwordResets).set({ usedAt: new Date() }).where(eq(schema.passwordResets.id, row.id));
    await tx.delete(schema.sessions).where(eq(schema.sessions.userId, row.userId)); // sign out everywhere
  });
  return ok();
});
