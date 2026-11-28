/**
 * Base de datos:
 *   npm run db:migrate   → aplica las migraciones
 *   npm run db:seed      → carga el gimnasio de demostración (APEX FITNESS)
 *   npm run db:reset     → borra todo y vuelve a cargar la demo
 *   npm run setup        → migrate + seed (primera vez)
 */
import { connectForScript } from "./db-connect";

const cmd = process.argv[2];
const { db, close, migrate, kind } = await connectForScript();
try {
  if (cmd === "migrate" || cmd === "setup" || cmd === "reset") {
    if (cmd === "reset") {
      const { sql } = await import("drizzle-orm");
      await db.execute(sql`drop schema if exists public cascade`);
      await db.execute(sql`create schema public`);
      await db.execute(sql`drop schema if exists drizzle cascade`);
      console.log("✓ Base vaciada");
    }
    await migrate();
    console.log(`✓ Migraciones aplicadas (${kind})`);
  }
  if (cmd === "seed" || cmd === "setup" || cmd === "reset") {
    const { seedDemo } = await import("../src/seed/seed");
    await seedDemo(db, { log: console.log });
  }
  if (!["migrate", "seed", "setup", "reset"].includes(cmd ?? "")) {
    console.log("Uso: tsx scripts/db.ts migrate|seed|setup|reset");
  }
} finally {
  await close();
}
