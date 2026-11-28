import Link from "next/link";
import { FlaskConical } from "lucide-react";

/** Aviso visible en todo el sitio cuando el gimnasio es de demostración. */
export function DemoBanner({ compact = false }: { compact?: boolean }) {
  return (
    <div className="relative z-50 border-b border-accent/25 bg-[color-mix(in_oklab,var(--c-accent)_12%,var(--c-bg))] text-[12.5px] text-fg/90">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2 text-center">
        <FlaskConical className="size-3.5 shrink-0 text-accent" aria-hidden />
        <p>
          <strong className="font-semibold">Demo:</strong> gimnasio, personas y datos ficticios.{" "}
          {!compact && <span className="hidden sm:inline">Los pagos no se cobran y las notificaciones no se envían. </span>}
          <Link href="/demo" className="font-semibold text-accent underline-offset-2 hover:underline">
            Probar la app sin cuenta
          </Link>
        </p>
      </div>
    </div>
  );
}
