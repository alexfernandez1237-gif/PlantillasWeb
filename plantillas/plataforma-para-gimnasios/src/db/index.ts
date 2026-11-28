import "server-only";
import path from "node:path";
import * as schema from "./schema";
import type { Db } from "./types";

/**
 * Conexión a la base de datos.
 *  - Con DATABASE_URL: PostgreSQL (Neon, Supabase, RDS, Railway, el que uses).
 *  - Sin DATABASE_URL: PGlite, un Postgres embebido que guarda los datos en .data/pglite.
 *    Ideal para probar en tu computadora sin instalar nada.
 * El esquema y las consultas son los mismos en los dos casos.
 */
export type { Db };

const g = globalThis as unknown as { __gymDb?: Promise<Db> };

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { Pool } = await import("pg");
    const { drizzle } = await import("drizzle-orm/node-postgres");
    const pool = new Pool({ connectionString: url, max: Number(process.env.DATABASE_POOL_MAX || 5) });
    return drizzle(pool, { schema });
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const dir = process.env.PGLITE_DIR || path.join(process.cwd(), ".data", "pglite");
  (await import("node:fs")).mkdirSync(dir, { recursive: true });
  const client = new PGlite(dir);
  await client.waitReady;
  return drizzle(client, { schema }) as unknown as Db;
}

export function getDb(): Promise<Db> {
  g.__gymDb ??= connect();
  return g.__gymDb;
}

export { schema };
