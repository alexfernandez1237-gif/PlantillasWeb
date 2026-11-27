import { ButtonLink } from "@/components/ui/button";

export function NotFoundContent() {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-start justify-center pt-20">
      <p className="eyebrow text-muted">Error 404</p>
      <h1 className="mt-5 text-display font-semibold">
        Nothing on this <span className="serif-accent">plinth.</span>
      </h1>
      <p className="mt-6 max-w-md text-muted">The page you’re looking for doesn’t exist or has moved.</p>
      <div className="mt-10 flex gap-3">
        <ButtonLink href="/">Home</ButtonLink>
        <ButtonLink href="/templates" variant="secondary">Browse templates</ButtonLink>
      </div>
    </div>
  );
}
