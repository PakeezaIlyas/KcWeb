import { z } from "zod";
import bcrypt from "bcryptjs";
import { getDb, schema } from "@/db";
import { ROLES } from "@/db/schema";
import { body, ok, requireApi, route } from "@/lib/api";

export const POST = route(async (req: Request) => {
  await requireApi(req, "staff.manage");
  const d = await body(req, z.object({
    name: z.string().trim().min(2).max(80), email: z.string().trim().toLowerCase().email().max(255),
    role: z.enum(ROLES), password: z.string().min(10).max(200),
  }));
  const db = await getDb();
  const [u] = await db.insert(schema.users).values({ name: d.name, email: d.email, role: d.role, passwordHash: await bcrypt.hash(d.password, 12) }).returning({ id: schema.users.id });
  return ok({ id: u.id });
});
