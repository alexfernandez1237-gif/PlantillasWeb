import type { Metadata } from "next";
import Link from "next/link";
import { getTenant } from "@/server/tenant";
import { LegalPage } from "@/components/site/legal";

export const metadata: Metadata = { title: "Términos y condiciones" };

export default async function TermsPage() {
  const t = await getTenant();
  const name = t.settings.legal.businessName || t.settings.brand.name;
  return (
    <LegalPage title="Términos y condiciones" updated="28 de noviembre de 2026">
      <p>
        Estos términos regulan el uso del sitio, de la app del socio y la contratación de membresías de {name}. Al crear una cuenta o contratar un plan los aceptás. <strong>Texto modelo:</strong> el gimnasio debe revisarlo con su asesor legal antes de publicarlo.
      </p>
      <h2>1. Membresías</h2>
      <ul>
        <li>Cada plan da acceso a los servicios que se detallan en la página de membresías durante el período contratado (mensual, trimestral o anual).</li>
        <li>Los precios publicados son finales e incluyen impuestos. Los planes trimestrales y anuales se pagan en un solo pago.</li>
        <li>La membresía se activa cuando se acredita el pago. Si ya tenés un plan vigente, el nuevo período empieza cuando termina el actual.</li>
        <li>La membresía es personal e intransferible.</li>
      </ul>
      <h2>2. Pagos</h2>
      <ul>
        <li>Los pagos online se procesan con Mercado Pago. El gimnasio no guarda datos de tarjetas.</li>
        <li>Si elegís pagar en recepción, el plan queda reservado y se activa cuando se registra el pago.</li>
      </ul>
      <h2>3. Derecho de arrepentimiento</h2>
      <p>
        Si contrataste online, podés revocar la aceptación dentro de los 10 días corridos desde la contratación, sin costo ni responsabilidad (art. 34 de la Ley 24.240 y art. 1110 del Código Civil y Comercial). Usá el{" "}
        <Link href="/arrepentimiento" className="text-accent underline">
          botón de arrepentimiento
        </Link>
        .
      </p>
      <h2>4. Clases y turnos</h2>
      <ul>
        <li>Las reservas de clases están sujetas al cupo disponible. Podés cancelar hasta una hora antes desde la app.</li>
        <li>Los turnos con entrenadores se solicitan desde la app y quedan sujetos a confirmación.</li>
      </ul>
      <h2>5. Salud</h2>
      <p>
        Antes de empezar a entrenar te recomendamos un apto médico. Las calculadoras de la app (índice de masa corporal y porcentaje de grasa estimado) son orientativas y <strong>no reemplazan un diagnóstico profesional</strong>. Las rutinas predefinidas son recomendaciones generales.
      </p>
      <h2>6. Uso de la app</h2>
      <p>No está permitido intentar acceder a datos de otros socios, ni usar la app para fines distintos del entrenamiento personal. El gimnasio puede suspender cuentas que incumplan estos términos.</p>
      <h2>7. Contacto</h2>
      <p>
        {t.settings.contact.address}, {t.settings.contact.city} · {t.settings.contact.email}
      </p>
    </LegalPage>
  );
}
