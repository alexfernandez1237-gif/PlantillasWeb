import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { requireAdminPage } from "@/server/staff";
import { saveContentAction } from "@/server/actions/admin/site";
import { ActionForm } from "@/components/ui/action-form";
import { SubmitButton } from "@/components/ui/form";
import { Card, PageHeader } from "@/components/ui/primitives";
import { ImageField, ListEditor } from "@/components/admin/list-editor";
import { ICONS } from "@/components/site/home-sections";

export const metadata: Metadata = { title: "Contenido del sitio" };
const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const ICON_LABELS: Record<string, string> = { dumbbell: "Mancuerna", chart: "Gráfico", users: "Grupo", trainer: "Entrenador", qr: "QR", shield: "Escudo", flame: "Fuego", trophy: "Trofeo", timer: "Cronómetro", camera: "Cámara" };

function Section({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <Card className="p-0">
      <details open={open} className="group">
        <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 font-semibold [&::-webkit-details-marker]:hidden">
          {title}
          <span className="text-xs font-normal text-muted transition-transform group-open:rotate-90">›</span>
        </summary>
        <div className="space-y-3 border-t border-line p-5">{children}</div>
      </details>
    </Card>
  );
}

function Field({ name, label, value, area = false, hint }: { name: string; label: string; value: string; area?: boolean; hint?: string }) {
  return (
    <label className="block text-[13px] font-medium text-fg/85">
      <span className="flex justify-between gap-2">
        {label}
        {hint && <span className="font-normal text-muted">{hint}</span>}
      </span>
      {area ? <textarea name={name} defaultValue={value} rows={3} className="field mt-1.5" /> : <input name={name} defaultValue={value} className="field mt-1.5" />}
    </label>
  );
}

export default async function ContentPage() {
  const { tenant } = await requireAdminPage();
  const c = tenant.settings.content;
  const ct = tenant.settings.contact;
  return (
    <div className="max-w-4xl">
      <PageHeader
        eyebrow="Sitio y marca"
        title="Contenido del sitio"
        description="Editá los textos, las fotos, los horarios y los datos de contacto. Al guardar, el sitio se actualiza al instante."
        actions={
          <Link href="/" target="_blank" className="flex items-center gap-1.5 text-sm text-muted hover:text-fg">
            Ver sitio <ExternalLink className="size-4" />
          </Link>
        }
      />
      {tenant.isDemo && <p className="mb-4 rounded-card border border-dashed border-accent/40 p-4 text-sm text-muted">Demo pública: podés recorrer y editar los campos, pero los cambios no se guardan porque los ven todos los visitantes.</p>}
      <ActionForm action={saveContentAction} className="space-y-3" persist>
        <Section title="Portada" open>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field name="content.hero.eyebrow" label="Texto superior" value={c.hero.eyebrow} />
            <Field name="content.hero.title" label="Título" value={c.hero.title} hint="La última palabra va en color" />
          </div>
          <Field name="content.hero.subtitle" label="Bajada" value={c.hero.subtitle} area />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field name="content.hero.ctaPrimary" label="Botón principal" value={c.hero.ctaPrimary} />
            <Field name="content.hero.ctaSecondary" label="Botón secundario" value={c.hero.ctaSecondary} />
          </div>
          <ImageField name="content.hero.image" value={c.hero.image} label="Imagen de fondo (horizontal, mínimo 1600 px)" />
        </Section>
        <Section title="Sobre el gimnasio">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field name="content.about.eyebrow" label="Texto superior" value={c.about.eyebrow} />
            <Field name="content.about.title" label="Título" value={c.about.title} />
          </div>
          <Field name="content.about.text" label="Texto" value={c.about.text} area />
          <ImageField name="content.about.image" value={c.about.image} label="Imagen (vertical)" />
          <p className="text-[13px] font-medium">Cifras destacadas</p>
          <ListEditor name="content.about.stats" initial={c.about.stats} max={4} fields={[{ key: "value", label: "Valor" }, { key: "label", label: "Descripción" }]} addLabel="Agregar cifra" />
        </Section>
        <Section title="Beneficios">
          <ListEditor name="content.benefits" initial={c.benefits} max={9} fields={[{ key: "icon", label: "Ícono", type: "select", options: Object.keys(ICONS).map((k) => ({ value: k, label: ICON_LABELS[k] ?? k })) }, { key: "title", label: "Título" }, { key: "text", label: "Texto", type: "textarea" }]} addLabel="Agregar beneficio" />
        </Section>
        <Section title="Instalaciones">
          <ListEditor name="content.facilities" initial={c.facilities} max={8} fields={[{ key: "title", label: "Nombre" }, { key: "text", label: "Descripción" }, { key: "image", label: "Foto", type: "image" }]} addLabel="Agregar espacio" />
        </Section>
        <Section title="Equipamiento">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field name="content.equipment.title" label="Título" value={c.equipment.title} />
            <Field name="content.equipment.text" label="Texto" value={c.equipment.text} />
          </div>
          <ImageField name="content.equipment.image" value={c.equipment.image} label="Imagen" />
          <ListEditor name="content.equipment.items" initial={c.equipment.items} max={12} fields={[{ key: "name", label: "Equipo" }, { key: "detail", label: "Detalle" }]} addLabel="Agregar equipo" />
        </Section>
        <Section title="Testimonios">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="content.testimonialsAreSamples" defaultChecked={c.testimonialsAreSamples} className="size-4 accent-[var(--c-accent)]" /> Son testimonios de ejemplo (se marcan como “Ejemplo” en el sitio)
          </label>
          <p className="text-xs text-muted">Publicá solo opiniones reales de socios, con su consentimiento. No uses nombres ni fotos de personas reconocibles sin autorización.</p>
          <ListEditor name="content.testimonials" initial={c.testimonials} max={9} fields={[{ key: "quote", label: "Testimonio", type: "textarea" }, { key: "author", label: "Nombre" }, { key: "detail", label: "Detalle (ej. Socia desde 2024)" }]} addLabel="Agregar testimonio" />
        </Section>
        <Section title="Preguntas frecuentes">
          <ListEditor name="content.faqs" initial={c.faqs} fields={[{ key: "q", label: "Pregunta", wide: true }, { key: "a", label: "Respuesta", type: "textarea" }]} addLabel="Agregar pregunta" />
        </Section>
        <Section title="Preguntas sobre membresías">
          <ListEditor name="content.membershipFaqs" initial={c.membershipFaqs} fields={[{ key: "q", label: "Pregunta", wide: true }, { key: "a", label: "Respuesta", type: "textarea" }]} addLabel="Agregar pregunta" />
        </Section>
        <Section title="Llamado final y pie">
          <Field name="content.finalCta.title" label="Título" value={c.finalCta.title} />
          <Field name="content.finalCta.text" label="Texto" value={c.finalCta.text} />
          <ImageField name="content.finalCta.image" value={c.finalCta.image} label="Imagen de fondo" />
          <Field name="content.footerNote" label="Nota del pie de página" value={c.footerNote} />
        </Section>
        <Section title="Contacto y redes">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field name="contact.address" label="Dirección" value={ct.address} />
            <Field name="contact.city" label="Barrio y ciudad" value={ct.city} />
            <Field name="contact.mapQuery" label="Búsqueda para el mapa" value={ct.mapQuery} hint="Como en Google Maps" />
            <Field name="contact.phone" label="Teléfono" value={ct.phone} />
            <Field name="contact.whatsapp" label="WhatsApp" value={ct.whatsapp} hint="Solo números, ej. 5491112345678" />
            <Field name="contact.email" label="Email" value={ct.email} />
            <Field name="contact.instagram" label="Instagram (enlace)" value={ct.instagram} />
            <Field name="contact.facebook" label="Facebook (enlace)" value={ct.facebook} />
            <Field name="contact.tiktok" label="TikTok (enlace)" value={ct.tiktok} />
            <Field name="contact.youtube" label="YouTube (enlace)" value={ct.youtube} />
          </div>
        </Section>
        <Section title="Horarios">
          <div className="grid gap-2 sm:grid-cols-2">
            {DAYS.map((d, i) => {
              const h = tenant.settings.hours[String(i + 1) as "1"];
              return (
                <div key={d} className="flex items-center gap-2 rounded-btn border border-line p-2.5 text-sm">
                  <span className="w-20">{d}</span>
                  <input type="time" name={`hours.${i + 1}.open`} defaultValue={h?.open ?? ""} className="field h-9 min-h-9 px-2 py-1" aria-label={`${d} apertura`} />
                  <input type="time" name={`hours.${i + 1}.close`} defaultValue={h?.close ?? ""} className="field h-9 min-h-9 px-2 py-1" aria-label={`${d} cierre`} />
                  <label className="flex items-center gap-1 text-xs text-muted">
                    <input type="checkbox" name={`hours.${i + 1}.closed`} defaultChecked={!h} className="size-3.5 accent-[var(--c-accent)]" /> Cerrado
                  </label>
                </div>
              );
            })}
          </div>
          <Field name="hoursNote" label="Aclaración" value={tenant.settings.hoursNote} hint="Ej. feriados" />
        </Section>
        <Section title="Datos legales">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field name="legal.businessName" label="Razón social" value={tenant.settings.legal.businessName} />
            <Field name="legal.taxId" label="CUIT" value={tenant.settings.legal.taxId} />
          </div>
        </Section>
        <div className="sticky bottom-4 z-10 flex justify-end">
          <SubmitButton size="lg" className="shadow-2xl" pendingText="Publicando…">
            Publicar cambios
          </SubmitButton>
        </div>
      </ActionForm>
    </div>
  );
}
