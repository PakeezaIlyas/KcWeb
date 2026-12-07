import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { body, HttpError, idParam, ok, requireApi, route } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = route<Ctx>(async (req, ctx) => {
  await requireApi(req, "customers.edit");
  const id = await idParam(ctx);
  const data = await body(req, z.object({ blocked: z.boolean() }));
  const db = await getDb();
  const res = await db.update(schema.customers).set(data).where(eq(schema.customers.id, id)).returning({ id: schema.customers.id });
  if (!res.length) throw new HttpError(404, "Customer not found");
  return ok();
});

export const DELETE = route<Ctx>(async (req, ctx) => {
  await requireApi(req, "customers.edit");
  const id = await idParam(ctx);
  const db = await getDb();
  const res = await db.delete(schema.customers).where(eq(schema.customers.id, id)).returning({ id: schema.customers.id });
  if (!res.length) throw new HttpError(404, "Customer not found");
  return ok();
});
