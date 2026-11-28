"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema as s } from "@/db";
import { adminCtx, demoGuard, ownerCtx } from "@/server/staff";
import { safe, UserError } from "@/server/errors";
import { audit } from "@/server/audit";
import { saveMedia } from "@/server/media";
import { formToObject } from "@/lib/form-object";
import { TIERS, type Tier } from "@/lib/features";
import type { FeatureKey, TenantSettings } from "@/lib/tenant-types";
import type { ActionState } from "@/components/ui/form";

const str = (max: number) => z.string().trim().max(max);
const img = z.string().trim().max(300).regex(/^\/(images|api\/media)\//, "Imagen inválida.");
const list = <T extends z.ZodTypeAny>(item: T, max: number) => z.array(item).max(max);

const contentSchema = z.object({
  hero: z.object({ eyebrow: str(80), title: str(80).min(2), subtitle: str(300), ctaPrimary: str(30).min(2), ctaSecondary: str(30), image: img }),
  about: z.object({ eyebrow: str(60), title: str(120), text: str(800), image: img, stats: list(z.object({ value: str(20), label: str(40) }), 4) }),
  benefits: list(z.object({ icon: str(20), title: str(60), text: str(200) }), 9),
  facilities: list(z.object({ title: str(60), text: str(200), image: img }), 8),
  equipment: z.object({ title: str(80), text: str(300), image: img, items: list(z.object({ name: str(60), detail: str(80) }), 12) }),
  testimonials: list(z.object({ quote: str(400), author: str(60), detail: str(80) }), 9),
  faqs: list(z.object({ q: str(200), a: str(800) }), 20),
  membershipFaqs: list(z.object({ q: str(200), a: str(800) }), 20),
  finalCta: z.object({ title: str(100), text: str(300), image: img }),
  footerNote: str(200),
});

const contactSchema = z.object({ address: str(120), city: str(80), mapQuery: str(160), phone: str(40), whatsapp: z.string().trim().regex(/^\d{0,15}$/, "WhatsApp: solo números con código de país (ej. 5491112345678)."), email: z.union([z.string().trim().email(), z.literal("")]), instagram: str(200), facebook: str(200), tiktok: str(200), youtube: str(200) });
const url = (v: string) => !v || /^https:\/\//.test(v);

/** Sube las imágenes nuevas (campos "<ruta>.file") y reemplaza la URL correspondiente. */
async function applyUploads(tenantId: string, fd: FormData, obj: Record<string, unknown>) {
  for (const [key, value] of fd.entries()) {
    if (!key.endsWith(".file") || !(value instanceof File) || value.size === 0) continue;
    const path = key.slice(0, -5).split(".");
    let cur = obj as Record<string, unknown>;
    for (const p of path.slice(0, -1)) cur = cur[/^\d+$/.test(p) ? Number(p) : p] as Record<string, unknown>;
    if (cur) cur[path.at(-1)!] = await saveMedia(tenantId, value, { maxWidth: 2200 });
  }
}

export async function saveContentAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const r = await safe(async () => {
    const { user, tenant } = await adminCtx();
    demoGuard(tenant, "el contenido del sitio");
    const obj = formToObject(fd);
    const content = (obj.content ?? {}) as Record<string, unknown>;
    await applyUploads(tenant.id, fd, obj);
    // Quita filas vacías de las listas.
    for (const k of ["benefits", "facilities", "testimonials", "faqs", "membershipFaqs"]) if (Array.isArray(content[k])) content[k] = (content[k] as Record<string, string>[]).filter((x) => Object.values(x).some((v) => String(v).trim()));
    const parsed = contentSchema.parse({ ...content, testimonialsAreSamples: undefined });
    const contact = contactSchema.parse(obj.contact ?? {});
    for (const k of ["instagram", "facebook", "tiktok", "youtube"] as const) if (!url(contact[k])) throw new UserError("Las redes sociales tienen que ser enlaces que empiecen con https://");
    const hours = {} as TenantSettings["hours"];
    for (let d = 1; d <= 7; d++) {
      const open = String(fd.get(`hours.${d}.open`) ?? "");
      const close = String(fd.get(`hours.${d}.close`) ?? "");
      const closed = fd.get(`hours.${d}.closed`) === "on";
      if (closed || !open || !close) hours[String(d) as "1"] = null;
      else {
        if (!/^\d{2}:\d{2}$/.test(open) || !/^\d{2}:\d{2}$/.test(close) || open >= close) throw new UserError("Revisá los horarios: la apertura tiene que ser antes del cierre.");
        hours[String(d) as "1"] = { open, close };
      }
    }
    const legal = z.object({ businessName: str(120), taxId: z.string().trim().regex(/^[\d-]{0,13}$/, "CUIT inválido.") }).parse(obj.legal ?? {});
    const settings: TenantSettings = {
      ...tenant.settings,
      content: { ...parsed, testimonialsAreSamples: fd.get("content.testimonialsAreSamples") === "on" },
      contact,
      hours,
      hoursNote: z.string().trim().max(120).parse(fd.get("hoursNote") ?? ""),
      legal,
    };
    const db = await getDb();
    await db.update(s.tenants).set({ settings }).where(eq(s.tenants.id, tenant.id));
    await audit({ tenantId: tenant.id, actorId: user.id, action: "site.content_updated", entity: "tenant", entityId: tenant.id });
    revalidatePath("/", "layout");
    return "Contenido publicado. Ya se ve en el sitio.";
  });
  return r.ok ? { ok: true, message: r.data } : { ok: false, error: r.error };
}

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Color inválido.");

export async function saveBrandAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const r = await safe(async () => {
    const { user, tenant } = await adminCtx();
    demoGuard(tenant, "la marca");
    const d = z
      .object({
        name: str(60).min(2),
        logoText: str(16).min(1),
        logoSuffix: str(16),
        tagline: str(120),
        bg: hex,
        surface: hex,
        text: hex,
        accent: hex,
        accentText: hex,
        font: z.enum(["deportiva", "condensada", "geometrica"]),
        radius: z.enum(["sharp", "soft", "round"]),
      })
      .parse(Object.fromEntries(fd));
    let logoUrl = tenant.settings.brand.logoUrl;
    if (fd.get("removeLogo") === "on") logoUrl = null;
    const file = fd.get("logo");
    if (file instanceof File && file.size > 0) logoUrl = await saveMedia(tenant.id, file, { maxWidth: 600, format: "png", alt: d.name });
    const settings: TenantSettings = {
      ...tenant.settings,
      brand: { name: d.name, logoText: d.logoText, logoSuffix: d.logoSuffix, tagline: d.tagline, logoUrl },
      theme: { bg: d.bg, surface: d.surface, text: d.text, accent: d.accent, accentText: d.accentText, font: d.font, radius: d.radius },
    };
    const db = await getDb();
    await db.update(s.tenants).set({ settings, name: d.name }).where(eq(s.tenants.id, tenant.id));
    await audit({ tenantId: tenant.id, actorId: user.id, action: "site.brand_updated", entity: "tenant", entityId: tenant.id });
    revalidatePath("/", "layout");
    return "Marca actualizada en el sitio, la app y el panel.";
  });
  return r.ok ? { ok: true, message: r.data } : { ok: false, error: r.error };
}

export async function saveFeaturesAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const r = await safe(async () => {
    const { user, tenant } = await ownerCtx();
    demoGuard(tenant, "las funciones");
    // En modo plataforma (varios gimnasios) el nivel lo define quien opera la plataforma, no el gimnasio.
    const tier = process.env.PLATFORM_DOMAIN ? tenant.tier : z.enum(Object.keys(TIERS) as [Tier, ...Tier[]]).parse(fd.get("tier"));
    const features = Object.fromEntries(Object.keys(tenant.features).map((k) => [k, fd.get(`f.${k}`) === "on"])) as Record<FeatureKey, boolean>;
    const db = await getDb();
    await db.update(s.tenants).set({ tier, features }).where(eq(s.tenants.id, tenant.id));
    await audit({ tenantId: tenant.id, actorId: user.id, action: "tenant.features_updated", entity: "tenant", entityId: tenant.id, meta: { tier } });
    revalidatePath("/", "layout");
    return "Funciones actualizadas.";
  });
  return r.ok ? { ok: true, message: r.data } : { ok: false, error: r.error };
}
