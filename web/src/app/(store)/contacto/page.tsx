import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactForm } from "@/components/store/contact-form";
import { Eyebrow } from "@/components/ui/tag";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Contacto",
  description: "¿Dudas sobre una plantilla, una licencia o tu pedido? Escribinos.",
  alternates: { canonical: "/contacto" },
};

export default function ContactoPage() {
  return (
    <div className="container-x pt-14 md:pt-20">
      <div className="grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Eyebrow dot>Contacto</Eyebrow>
          <h1 className="mt-5 text-headline font-semibold">
            Hablá con <span className="serif-accent">una persona.</span>
          </h1>
          <p className="mt-6 max-w-sm leading-relaxed text-muted">Consultas antes de comprar, licencias, soporte o alianzas. Te respondemos {site.supportResponse}.</p>
          <dl className="mt-12 space-y-6 border-t border-line pt-8 text-[15px]">
            <div><dt className="eyebrow text-muted">Email</dt><dd className="mt-2"><a href={`mailto:${site.email}`} className="underline decoration-line-strong underline-offset-4 hover:decoration-ink">{site.email}</a></dd></div>
            {site.whatsapp && (
              <div><dt className="eyebrow text-muted">WhatsApp</dt><dd className="mt-2"><a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-4 hover:decoration-ink">Escribinos por WhatsApp</a></dd></div>
            )}
            <div><dt className="eyebrow text-muted">Dónde estamos</dt><dd className="mt-2">{site.location}</dd></div>
            <div><dt className="eyebrow text-muted">Horario de atención</dt><dd className="mt-2">Lunes a viernes, de 10 a 18 h</dd></div>
          </dl>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <Suspense fallback={null}>
            <ContactForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
