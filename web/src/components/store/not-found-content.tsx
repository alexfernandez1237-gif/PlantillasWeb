import { ButtonLink } from "@/components/ui/button";

export function NotFoundContent() {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-start justify-center pt-20">
      <p className="eyebrow text-muted">Error 404</p>
      <h1 className="mt-5 text-display font-semibold">
        Acá no hay <span className="serif-accent">nada para ver.</span>
      </h1>
      <p className="mt-6 max-w-md text-muted">La página que buscás no existe o cambió de lugar.</p>
      <div className="mt-10 flex gap-3">
        <ButtonLink href="/">Ir al inicio</ButtonLink>
        <ButtonLink href="/plantillas" variant="secondary">Ver plantillas</ButtonLink>
      </div>
    </div>
  );
}
