import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type * as schema from "./schema";

/** Tipo de la base (sirve igual para PGlite y Postgres). */
export type Db = NodePgDatabase<typeof schema>;
