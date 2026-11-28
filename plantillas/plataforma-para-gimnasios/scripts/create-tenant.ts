/**
 * Crea un gimnasio nuevo (multi-gimnasio o instalación propia).
 *
 *   npm run tenant:create -- --slug fuerza --name "Fuerza Club" \
 *     --admin-email dueno@fuerzaclub.com.ar --admin-name "Ana Pérez" [--tier completo] [--domain www.fuerzaclub.com.ar]
 *
 * Crea: el gimnasio con contenido base editable, la biblioteca de ejercicios y rutinas,
 * planes Basic / Pro / Elite de ejemplo (editá los precios desde el panel), los tipos de clase
 * y la cuenta del dueño con una contraseña temporal que se muestra una sola vez.
 */
import { randomBytes } from "node:crypto";
import { connectForScript } from "./db-connect";
import * as s from "../src/db/schema";
import { createTenant } from "../src/seed/seed";
import { APEX_CLASS_TYPES, APEX_PLANS, APEX_SETTINGS, DEFAULT_DURATIONS } from "../src/seed/apex";
import type { TenantSettings } from "../src/lib/tenant-types";
import type { Tier } from "../src/lib/features";

const args = Object.fromEntries(
  process.argv.slice(2).reduce<[string, string][]>((acc, cur, i, arr) => (cur.startsWith("--") ? [...acc, [cur.slice(2), arr[i + 1]?.startsWith("--") ? "" : (arr[i + 1] ?? "")]] : acc), []),
);
const slug = String(args.slug ?? "").toLowerCase();
const name = String(args.name ?? "").trim();
const email = String(args["admin-email"] ?? "").toLowerCase();
if (!/^[a-z0-9-]{2,30}$/.test(slug) || !name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.log('Uso: npm run tenant:create -- --slug <slug> --name "<Nombre>" --admin-email <email> [--admin-name "<Nombre>"] [--tier esencial|profesional|completo] [--domain <dominio>]');
  process.exit(1);
}
const tier = (["esencial", "profesional", "completo"].includes(String(args.tier)) ? args.tier : "completo") as Tier;
const words = name.toUpperCase().split(/\s+/);

const settings: TenantSettings = {
  ...APEX_SETTINGS,
  brand: { name, logoText: words[0].slice(0, 16), logoSuffix: words.slice(1).join(" ").slice(0, 16), logoUrl: null, tagline: "Entrenamiento con método y comunidad." },
  contact: { address: "Completá la dirección", city: "Ciudad", mapQuery: "", phone: "", whatsapp: "", email, instagram: "", facebook: "", tiktok: "", youtube: "" },
  content: {
    ...APEX_SETTINGS.content,
    hero: { ...APEX_SETTINGS.content.hero, eyebrow: `Gimnasio · ${name}`, title: "ENTRENÁ CON MÉTODO.", subtitle: "Editá este texto desde el panel: Contenido del sitio." },
    about: { ...APEX_SETTINGS.content.about, eyebrow: `Sobre ${name}`, title: "Contá la historia de tu gimnasio.", text: "Editá este texto desde el panel." },
    testimonials: [],
    testimonialsAreSamples: false,
    footerNote: "",
  },
  legal: { businessName: name, taxId: "" },
};

const { db, close, migrate } = await connectForScript();
try {
  await migrate();
  const password = `${randomBytes(5).toString("hex")}-${randomBytes(5).toString("hex")}`;
  const { tenant } = await createTenant(db, { slug, name, tier, settings, adminEmail: email, adminName: String(args["admin-name"] || "Administración"), adminPassword: password, domain: args.domain ? String(args.domain).toLowerCase() : null });
  await db.insert(s.plans).values(APEX_PLANS.map((p, i) => ({ ...p, tenantId: tenant.id, durations: DEFAULT_DURATIONS, sort: i })));
  await db.insert(s.classTypes).values(APEX_CLASS_TYPES.map(({ key: _k, ...c }) => ({ ...c, tenantId: tenant.id })));
  console.log(`✓ Gimnasio "${name}" creado (slug: ${slug}, nivel: ${tier})`);
  console.log(`  Dueño: ${email}`);
  console.log(`  Contraseña temporal: ${password}  ← cambiala al ingresar (se muestra una sola vez)`);
  console.log(`  Acceso: ${args.domain ? `https://${args.domain}` : process.env.PLATFORM_DOMAIN ? `https://${slug}.${process.env.PLATFORM_DOMAIN}` : "dominio configurado o DEFAULT_TENANT"}/ingresar`);
} catch (err) {
  if (String((err as { code?: string }).code) === "23505" || String(err).includes("duplicate")) console.error("✗ Ya existe un gimnasio con ese slug o dominio.");
  else throw err;
} finally {
  await close();
}
