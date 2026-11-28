import Link from "next/link";
import { AtSign, MapPin, Phone } from "lucide-react";
import type { TenantSettings } from "@/lib/tenant-types";
import { Logo } from "@/components/brand/logo";

export function SiteFooter({ settings }: { settings: TenantSettings }) {
  const c = settings.contact;
  const socials = [
    { label: "Instagram", href: c.instagram },
    { label: "Facebook", href: c.facebook },
    { label: "TikTok", href: c.tiktok },
    { label: "YouTube", href: c.youtube },
  ].filter((s) => s.href);
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-line bg-bg">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[1.3fr_1fr_1fr_1fr] md:px-8">
        <div>
          <Logo brand={settings.brand} />
          <p className="mt-4 max-w-xs text-sm text-muted">{settings.brand.tagline}</p>
          {socials.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2">
              {socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs text-fg/80 hover:border-fg/40">
                    <AtSign className="size-3.5" />
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <p className="eyebrow text-muted">Gimnasio</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/membresias" className="text-fg/80 hover:text-fg">Membresías</Link></li>
            <li><Link href="/clases" className="text-fg/80 hover:text-fg">Clases y horarios</Link></li>
            <li><Link href="/#entrenadores" className="text-fg/80 hover:text-fg">Entrenadores</Link></li>
            <li><Link href="/ingresar" className="text-fg/80 hover:text-fg">App del socio</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow text-muted">Contacto</p>
          <ul className="mt-4 space-y-2.5 text-sm text-fg/80">
            <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-muted" />{c.address}, {c.city}</li>
            {c.phone && <li className="flex gap-2"><Phone className="mt-0.5 size-4 shrink-0 text-muted" /><a href={`tel:${c.phone.replace(/[^+\d]/g, "")}`} className="hover:text-fg">{c.phone}</a></li>}
            {c.email && <li className="flex gap-2"><AtSign className="mt-0.5 size-4 shrink-0 text-muted" /><a href={`mailto:${c.email}`} className="hover:text-fg">{c.email}</a></li>}
          </ul>
        </div>
        <div>
          <p className="eyebrow text-muted">Legales</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/terminos" className="text-fg/80 hover:text-fg">Términos y condiciones</Link></li>
            <li><Link href="/privacidad" className="text-fg/80 hover:text-fg">Privacidad</Link></li>
            <li><Link href="/arrepentimiento" className="font-semibold text-fg hover:text-accent">Botón de arrepentimiento</Link></li>
            <li><a href="https://www.argentina.gob.ar/produccion/defensadelconsumidor/formulario" target="_blank" rel="noopener noreferrer" className="text-fg/80 hover:text-fg">Defensa de las y los consumidores</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-muted md:flex-row md:items-center md:justify-between md:px-8">
          <p>© {year} {settings.legal.businessName || settings.brand.name}{settings.legal.taxId ? ` · CUIT ${settings.legal.taxId}` : ""}</p>
          <p>{settings.content.footerNote}</p>
        </div>
      </div>
    </footer>
  );
}
