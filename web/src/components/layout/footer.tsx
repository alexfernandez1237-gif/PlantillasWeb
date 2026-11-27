import Link from "next/link";
import { categories } from "@/data/categories";
import { site } from "@/data/site";
import { LogoMark } from "./logo";

const columns = [
  {
    title: "Plantillas",
    links: [
      { label: "Todas las plantillas", href: "/plantillas" },
      { label: "Novedades", href: "/plantillas?orden=newest" },
      { label: "Plantillas gratis", href: "/plantillas?q=gratis" },
      { label: "Framer", href: "/plantillas?plataforma=framer" },
      { label: "Shopify", href: "/plantillas?plataforma=shopify" },
    ],
  },
  { title: "Rubros", links: categories.map((c) => ({ label: c.name, href: `/categorias/${c.id}` })) },
  {
    title: "Plinto",
    links: [
      { label: "Nosotros", href: "/nosotros" },
      { label: "Contacto", href: "/contacto" },
      { label: "Preguntas frecuentes", href: "/preguntas-frecuentes" },
    ],
  },
  {
    title: "Legales",
    links: [
      { label: "Licencia de uso", href: "/licencia" },
      { label: "Reembolsos", href: "/reembolsos" },
      { label: "Botón de arrepentimiento", href: "/arrepentimiento" },
      { label: "Privacidad", href: "/privacidad" },
      { label: "Términos y condiciones", href: "/terminos" },
    ],
  },
];

export function Footer() {
  const social = Object.entries(site.social).filter(([, url]) => url);
  return (
    <footer className="mt-24 bg-ink text-paper">
      <div className="container-x pt-20 pb-10">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="max-w-sm text-[clamp(1.75rem,1.2rem+1.6vw,2.5rem)] font-medium leading-[1.05] tracking-[-0.035em]">
              Webs listas para lanzar, <span className="serif-accent text-vermilion">pensadas para tu rubro.</span>
            </p>
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-paper/60">
              Hecho en {site.location.split(",")[0]}. ¿Consultas?{" "}
              <a className="underline decoration-paper/30 underline-offset-4 hover:decoration-paper" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </p>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-8">
            {columns.map((col) => (
              <div key={col.title}>
                <p className="eyebrow text-paper/50">{col.title}</p>
                <ul className="mt-5 space-y-3 text-[14px]">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-paper/80 transition-colors hover:text-paper">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-20 flex items-end justify-between gap-6 overflow-hidden">
          <p className="select-none text-[clamp(5rem,2rem+15vw,17rem)] font-semibold leading-[0.78] tracking-[-0.07em] text-paper" aria-hidden>
            {site.name}
          </p>
          <LogoMark className="mb-[1.2vw] hidden size-[clamp(3rem,1rem+5vw,6.5rem)] text-paper sm:block" />
        </div>

        {/* Información obligatoria para consumidores (Argentina) */}
        <div className="mt-10 grid gap-6 border-t border-paper/15 pt-6 text-[12.5px] text-paper/60 md:grid-cols-12">
          <div className="md:col-span-5">
            <a
              href={site.legal.consumerComplaintsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block rounded-lg border border-paper/20 px-4 py-3 leading-snug text-paper/85 transition-colors hover:border-paper/50"
            >
              Defensa de las y los Consumidores.
              <br />
              Para reclamos <span className="underline underline-offset-4">ingrese aquí</span>
            </a>
          </div>
          <div className="space-y-1.5 md:col-span-4">
            <p>{site.legal.ownerName || "Titular: a completar"} · CUIT {site.legal.cuit || "a completar"} · {site.legal.taxStatus}</p>
            <p>{site.legal.address || "Domicilio: a completar"}</p>
            <p>Pagos procesados por {site.paymentProvider}. Precios finales en pesos argentinos.</p>
          </div>
          <div className="flex items-start gap-4 md:col-span-3 md:justify-end">
            {site.legal.dataFiscalUrl && (
              <a href={site.legal.dataFiscalUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-paper">
                Data fiscal (ARCA)
              </a>
            )}
            {social.map(([name, url]) => (
              <a key={name} href={url} target="_blank" rel="noopener noreferrer" className="capitalize hover:text-paper">
                {name}
              </a>
            ))}
          </div>
        </div>
        <p className="mt-6 text-[12.5px] text-paper/45">© {new Date().getFullYear()} {site.name}. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}
