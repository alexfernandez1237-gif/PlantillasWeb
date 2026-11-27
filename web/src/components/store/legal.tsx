import type { ReactNode } from "react";
import { site } from "@/data/site";
import { formatDate } from "@/lib/format";
import { Eyebrow } from "../ui/tag";

export function LegalPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="container-x pt-14 md:pt-20">
      <div className="grid gap-12 lg:grid-cols-12">
        <header className="lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <Eyebrow dot>Legales</Eyebrow>
            <h1 className="mt-5 text-headline font-semibold">{title}</h1>
            <p className="mt-6 text-[14px] text-muted">Última actualización: {formatDate(site.legalLastUpdated)}</p>
          </div>
        </header>
        <article className="lg:col-span-7 lg:col-start-6">
          {site.legalDraft && (
            <p className="mb-10 rounded-[16px] border border-dashed border-line-strong bg-paper-2 px-5 py-4 text-[14px] leading-relaxed text-muted">
              Borrador para la tienda en vista previa. Este documento será revisado por un abogado antes del lanzamiento y puede cambiar.
            </p>
          )}
          <p className="text-[18px] leading-relaxed">{intro}</p>
          <div className="legal mt-10 space-y-10">{children}</div>
        </article>
      </div>
    </div>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line pt-8">
      <h2 className="text-[22px] font-medium tracking-[-0.02em]">{title}</h2>
      <div className="mt-4 space-y-4 text-[15.5px] leading-relaxed text-graphite [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_ul]:space-y-2">{children}</div>
    </section>
  );
}
