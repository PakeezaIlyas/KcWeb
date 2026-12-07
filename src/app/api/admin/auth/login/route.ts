import { z } from "zod";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { body, checkOrigin, clientIp, HttpError, ok, route } from "@/lib/api";
import { clearLoginFailures, createSession, loginBlocked, recordLoginFailure } from "@/lib/auth";

import crypto from "node:crypto";

// Hash of a random string, so unknown emails take the same time as wrong passwords.
const DUMMY = bcrypt.hashSync(crypto.randomBytes(16).toString("hex"), 12);

export const POST = route(async (req: Request) => {
  checkOrigin(req);
  const { email, password } = await body(req, z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1).max(200) }));
  const key = `${email}|${clientIp(req)}`;
  if (loginBlocked(key)) throw new HttpError(429, "Too many attempts. Try again in 15 minutes.");
  const db = await getDb();
  const user = await db.query.users.findFirst({ where: eq(schema.users.email, email) });
  const valid = await bcrypt.compare(password, user?.passwordHash || DUMMY);
  if (!user || !valid || !user.active) {
    recordLoginFailure(key);
    throw new HttpError(401, user && valid && !user.active ? "This account has been disabled" : "Incorrect email or password");
  }
  clearLoginFailures(key);
  await createSession(user.id);
  return ok();
});
