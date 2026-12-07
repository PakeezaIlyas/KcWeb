import { z } from "zod";
import bcrypt from "bcryptjs";
import { and, eq, ne } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { body, HttpError, ok, requireApi, route } from "@/lib/api";

/** Update own name/email, or change password (requires the current one). */
export const PATCH = route(async (req: Request) => {
  const s = await requireApi(req, "dashboard");
  const d = await body(req, z.object({
    name: z.string().trim().min(2).max(80).optional(),
    email: z.string().trim().toLowerCase().email().max(255).optional(),
    currentPassword: z.string().max(200).optional(),
    newPassword: z.string().min(10).max(200).optional(),
  }));
  const db = await getDb();
  const u = await db.query.users.findFirst({ where: eq(schema.users.id, s.user.id) });
  if (!u) throw new HttpError(401, "Not signed in");
  const set: Partial<typeof schema.users.$inferInsert> = {};
  if (d.name) set.name = d.name;
  if (d.email && d.email !== u.email || d.newPassword) {
    if (!d.currentPassword || !(await bcrypt.compare(d.currentPassword, u.passwordHash))) throw new HttpError(400, "Your current password is incorrect");
  }
  if (d.email) set.email = d.email;
  if (d.newPassword) set.passwordHash = await bcrypt.hash(d.newPassword, 12);
  if (Object.keys(set).length) await db.update(schema.users).set(set).where(eq(schema.users.id, u.id));
  if (d.newPassword) await db.delete(schema.sessions).where(and(eq(schema.sessions.userId, u.id), ne(schema.sessions.id, s.sessionId)));
  return ok();
});
