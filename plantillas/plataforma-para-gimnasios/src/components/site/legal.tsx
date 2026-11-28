export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl px-5 py-20 md:px-8 md:py-28">
      <p className="eyebrow text-accent">Legales</p>
      <h1 className="display mt-4 text-4xl md:text-6xl">{title}</h1>
      <p className="mt-3 text-sm text-muted">Última actualización: {updated}</p>
      <div className="mt-10 space-y-5 text-[15px] leading-relaxed text-fg/85 [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-fg [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_ul]:space-y-2">{children}</div>
    </article>
  );
}
