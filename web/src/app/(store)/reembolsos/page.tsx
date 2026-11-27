import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSection } from "@/components/store/legal";
import { site } from "@/data/site";

export const metadata: Metadata = { title: "Reembolsos y arrepentimiento", description: "Cuándo y cómo podés pedir la devolución de una compra en Plinto.", alternates: { canonical: "/reembolsos" } };

export default function ReembolsosPage() {
  return (
    <LegalPage title="Reembolsos y arrepentimiento" intro="Las plantillas son productos digitales que se entregan al instante. Igual queremos que compres tranquilo: acá te contamos cuándo te devolvemos el dinero y cómo pedirlo.">
      <LegalSection title="1. Derecho de arrepentimiento (10 días)">
        <p>
          Como comprás a distancia, tenés derecho a revocar la compra dentro de los <strong>10 días corridos</strong> desde que la hiciste, sin
          tener que dar explicaciones (art. 34 de la Ley 24.240 y art. 1110 del Código Civil y Comercial). Lo pedís desde el{" "}
          <Link href="/arrepentimiento" className="underline underline-offset-4">botón de arrepentimiento</Link>, sin registrarte ni hacer otro
          trámite, y dentro de las 24 horas te enviamos el código de identificación de tu pedido de arrepentimiento.
        </p>
        <p>
          Tené en cuenta que el art. 1116 del Código Civil y Comercial excluye de este derecho a los archivos informáticos suministrados por vía
          electrónica que puedan descargarse o reproducirse de inmediato para uso permanente. Si ya duplicaste o descargaste la plantilla, analizamos
          cada caso de buena fe.
        </p>
      </LegalSection>
      <LegalSection title="2. Cuándo devolvemos el dinero siempre">
        <ul>
          <li><strong>Falla técnica</strong>: la plantilla no funciona como se describe y no podemos resolverlo dentro de los 7 días hábiles desde tu aviso.</li>
          <li><strong>Compra duplicada</strong>: compraste por error dos veces la misma plantilla con la misma licencia.</li>
          <li><strong>Cobro no autorizado</strong>: la compra se hizo sin tu permiso.</li>
        </ul>
      </LegalSection>
      <LegalSection title="3. Antes de comprar">
        <p>
          Cada plantilla tiene una demo completa en vivo, la lista de páginas y funcionalidades y sus requisitos (plataforma y plan). Revisalos —y
          preguntanos lo que quieras— antes de comprar.
        </p>
      </LegalSection>
      <LegalSection title="4. Cambio de licencia">
        <p>¿Compraste la Estándar y necesitás la Estudio? En lugar de un reembolso, cambiá de licencia pagando la diferencia.</p>
      </LegalSection>
      <LegalSection title="5. Cómo se hace la devolución">
        <p>
          La devolución se hace por el mismo medio de pago, a través de {site.paymentProvider}. Los plazos de acreditación dependen de
          {" "}{site.paymentProvider} y de tu banco o tarjeta. Cuando se devuelve una compra, la licencia queda sin efecto.
        </p>
        <p>
          Para cualquier otro caso, escribinos desde <Link href="/contacto" className="underline underline-offset-4">contacto</Link> (tema “Reembolsos”) o a {site.email}, con tu número de pedido.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
