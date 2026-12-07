import crypto from "node:crypto";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { baseUrl, body, checkOrigin, ok, rateLimit, route } from "@/lib/api";
import { sha256 } from "@/lib/auth";
import { sendMail } from "@/lib/mail";

export const POST = route(async (req: Request) => {
  checkOrigin(req);
  rateLimit(req, "forgot", 5, 60 * 60_000);
  const { email } = await body(req, z.object({ email: z.string().trim().toLowerCase().email() }));
  const db = await getDb();
  const user = await db.query.users.findFirst({ where: eq(schema.users.email, email) });
  if (user?.active) {
    const token = crypto.randomBytes(32).toString("base64url");
    await db.insert(schema.passwordResets).values({ id: sha256(token), userId: user.id, expiresAt: new Date(Date.now() + 3600_000) });
    const link = `${baseUrl(req)}/admin/reset?token=${token}`;
    await sendMail(user.email, "Reset your Karan Collection admin password", `Hello ${user.name},\n\nUse this link to choose a new password (valid for 1 hour):\n${link}\n\nIf you did not ask for this, you can ignore this email.`);
  }
  return ok(); // same answer either way, so emails cannot be probed
});
