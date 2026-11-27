import type { Metadata } from "next";
import Link from "next/link";
import { WithdrawalForm } from "@/components/store/withdrawal-form";
import { Eyebrow } from "@/components/ui/tag";

export const metadata: Metadata = {
  title: "Botón de arrepentimiento",
  description: "Revocá tu compra dentro de los 10 días corridos, sin registrarte (Res. SCI 424/2020).",
  alternates: { canonical: "/arrepentimiento" },
};

export default function ArrepentimientoPage() {
  return (
    <div className="container-x pt-14 md:pt-20">
      <div className="grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Eyebrow dot>Botón de arrepentimiento</Eyebrow>
          <h1 className="mt-5 text-headline font-semibold">
            ¿Te arrepentiste <span className="serif-accent">de tu compra?</span>
          </h1>
          <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-muted">
            <p>Tenés <strong className="text-ink">10 días corridos</strong> desde la compra para revocarla. No necesitás registrarte ni explicar el motivo.</p>
            <p>Al enviar el formulario te damos en el momento un <strong className="text-ink">código de identificación</strong>, y también te lo mandamos por email.</p>
            <p>
              Más detalles en la <Link href="/reembolsos" className="text-ink underline underline-offset-4">política de reembolsos</Link>.
            </p>
          </div>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <WithdrawalForm />
        </div>
      </div>
    </div>
  );
}
