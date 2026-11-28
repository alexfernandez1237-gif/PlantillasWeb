/** Conexión para scripts (fuera de Next). Misma lógica que src/db/index.ts. */
import path from "node:path";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "../src/db/schema";

export type ScriptDb = NodePgDatabase<typeof schema>;

export async function connectForScript(): Promise<{ db: ScriptDb; close: () => Promise<void>; kind: "postgres" | "pglite"; migrate: () => Promise<void> }> {
  const migrationsFolder = path.join(process.cwd(), "drizzle");
  if (process.env.DATABASE_URL) {
    const { Pool } = await import("pg");
    const { drizzle } = await import("drizzle-orm/node-postgres");
    const { migrate } = await import("drizzle-orm/node-postgres/migrator");
    const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 2 });
    const db = drizzle(pool, { schema });
    return { db, kind: "postgres", close: () => pool.end(), migrate: () => migrate(db, { migrationsFolder }) };
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const dir = process.env.PGLITE_DIR || path.join(process.cwd(), ".data", "pglite");
  (await import("node:fs")).mkdirSync(dir, { recursive: true });
  const client = new PGlite(dir);
  await client.waitReady;
  const db = drizzle(client, { schema });
  return { db: db as unknown as ScriptDb, kind: "pglite", close: () => client.close(), migrate: () => migrate(db, { migrationsFolder }) };
}
