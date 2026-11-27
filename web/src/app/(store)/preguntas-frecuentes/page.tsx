import type { Metadata } from "next";
import Link from "next/link";
import { Accordion } from "@/components/ui/accordion";
import { Eyebrow } from "@/components/ui/tag";
import { faqs, type Faq } from "@/data/faqs";
import { JsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Preguntas frecuentes",
  description: "Compra, pagos, licencias, entrega, actualizaciones y reembolsos: las respuestas a las dudas más comunes sobre las plantillas de Plinto.",
  alternates: { canonical: "/preguntas-frecuentes" },
};

const groups: Faq["group"][] = ["Compra y pago", "Licencias", "Uso de las plantillas", "Soporte y reembolsos"];

export default function PreguntasPage() {
  return (
    <div className="container-x pt-14 md:pt-20">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
      <Eyebrow dot>Preguntas frecuentes</Eyebrow>
      <h1 className="mt-5 max-w-[16ch] text-headline font-semibold">
        Todo lo que querés saber <span className="serif-accent">antes de comprar.</span>
      </h1>
      <div className="mt-16 space-y-20">
        {groups.map((g) => (
          <section key={g} className="grid gap-8 lg:grid-cols-12">
            <h2 className="text-title font-semibold lg:col-span-4">{g}</h2>
            <Accordion items={faqs.filter((f) => f.group === g)} className="lg:col-span-8" />
          </section>
        ))}
      </div>
      <p className="mt-20 text-muted">
        ¿Te quedó alguna duda? <Link href="/contacto" className="text-ink underline underline-offset-4">Escribinos</Link>.
      </p>
    </div>
  );
}
