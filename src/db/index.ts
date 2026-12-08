import "server-only";
import path from "node:path";
import fs from "node:fs";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "./schema";
import { seedIfEmpty } from "./seed";

export type DB = NodePgDatabase<typeof schema>;

const MIGRATIONS = path.join(process.cwd(), "drizzle");

/**
 * One database per server process.
 * - DATABASE_URL set  -> real PostgreSQL via node-postgres (production).
 * - otherwise         -> PGlite (PostgreSQL compiled to WASM) stored in ./data/db, no install needed.
 * Migrations from ./drizzle run on first use, then the catalog is seeded if the database is empty.
 */
async function connect(): Promise<DB> {
  let db: DB;
  if (process.env.DATABASE_URL) {
    const { Pool } = await import("pg");
    const { drizzle } = await import("drizzle-orm/node-postgres");
    const { migrate } = await import("drizzle-orm/node-postgres/migrator");
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined,
      max: process.env.VERCEL ? 3 : 10, // serverless: many small instances, keep each pool small
    });
    db = drizzle(pool, { schema });
    // Several serverless instances can cold-start at once: let only one migrate and seed at a time.
    // Session advisory locks need a direct connection (not a transaction pooler such as Neon's -pooler host).
    const direct = process.env.DATABASE_URL_UNPOOLED || process.env.POSTGRES_URL_NON_POOLING;
    const { Client } = await import("pg");
    const directClient = direct ? new Client({ connectionString: direct, ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined }) : null;
    const pooled = directClient ? null : await pool.connect();
    if (directClient) await directClient.connect();
    const client = (directClient ?? pooled)!;
    try {
      await client.query("select pg_advisory_lock(727001)");
      const locked = drizzle(client, { schema });
      await migrate(locked, { migrationsFolder: MIGRATIONS });
      await seedIfEmpty(locked as unknown as DB);
    } finally {
      await client.query("select pg_advisory_unlock(727001)").catch(() => {});
      if (directClient) await directClient.end(); else pooled!.release();
    }
    return db;
  } else {
    const { PGlite } = await import("@electric-sql/pglite");
    const { drizzle } = await import("drizzle-orm/pglite");
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    const dir = path.join(process.cwd(), "data", "db");
    fs.mkdirSync(dir, { recursive: true });
    const client = new PGlite(dir);
    const pgl = drizzle(client, { schema });
    await migrate(pgl, { migrationsFolder: MIGRATIONS });
    db = pgl as unknown as DB;
  }
  await seedIfEmpty(db);
  return db;
}

const g = globalThis as unknown as { __kcDb?: Promise<DB> };

export function getDb(): Promise<DB> {
  if (!g.__kcDb) {
    g.__kcDb = connect().catch(err => {
      g.__kcDb = undefined;
      throw err;
    });
  }
  return g.__kcDb;
}

export { schema };
