import "server-only";
import "./errors";
import { cache } from "react";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { getDb, schema as s } from "@/db";
import { effectiveFeatures } from "@/lib/features";
import type { FeatureKey } from "@/lib/tenant-types";

/**
 * Resuelve el gimnasio de la petición (multi-tenant):
 *  1. dominio propio (tenants.domain), ej. www.apexfitness.com.ar
 *  2. subdominio de la plataforma, ej. apex.mi-saas.com (PLATFORM_DOMAIN=mi-saas.com)
 *  3. gimnasio por defecto (DEFAULT_TENANT, para instalaciones de un solo gimnasio)
 */
export const getTenant = cache(async () => {
  const db = await getDb();
  const host = ((await headers()).get("host") ?? "").split(":")[0].toLowerCase();
  let tenant = host ? (await db.select().from(s.tenants).where(eq(s.tenants.domain, host)).limit(1))[0] : undefined;
  const platform = process.env.PLATFORM_DOMAIN?.toLowerCase();
  if (!tenant && platform && host.endsWith(`.${platform}`)) {
    const slug = host.slice(0, -platform.length - 1);
    tenant = (await db.select().from(s.tenants).where(eq(s.tenants.slug, slug)).limit(1))[0];
  }
  if (!tenant) {
    const slug = process.env.DEFAULT_TENANT || "apex";
    tenant = (await db.select().from(s.tenants).where(eq(s.tenants.slug, slug)).limit(1))[0];
  }
  if (!tenant) throw new Error("No hay ningún gimnasio configurado. Corré `npm run setup` para cargar la demo.");
  return { ...tenant, features: effectiveFeatures(tenant.tier, tenant.features) };
});

export type Tenant = Awaited<ReturnType<typeof getTenant>>;

export function hasFeature(tenant: Tenant, key: FeatureKey): boolean {
  return tenant.features[key];
}

export function demoEnabled(tenant: Tenant): boolean {
  return tenant.isDemo && (process.env.DEMO_MODE ?? "on") !== "off";
}
