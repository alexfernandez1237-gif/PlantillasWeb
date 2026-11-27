import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSection } from "@/components/store/legal";
import { site } from "@/data/site";
import { seller } from "@/lib/legal";

export const metadata: Metadata = { title: "Términos y condiciones", description: "Condiciones para usar la tienda Plinto y comprar plantillas.", alternates: { canonical: "/terminos" } };

export default function TerminosPage() {
  return (
    <LegalPage title="Términos y condiciones" intro={`Estos términos regulan el uso del sitio de ${site.name} y la compra de plantillas. Al comprar también aceptás la Licencia de uso y la política de Reembolsos.`}>
      <LegalSection title="1. Quién vende">
        <p>
          {seller.name}, CUIT {seller.cuit}, {seller.taxStatus}, con domicilio en {seller.address}. Contacto: {site.email}. Los pagos los procesa{" "}
          {site.paymentProvider}.
        </p>
      </LegalSection>
      <LegalSection title="2. Productos">
        <p>
          Vendemos licencias de uso de plantillas web digitales. Cada ficha describe la plataforma, las páginas, las funcionalidades y los requisitos.
          Las demos en vivo usan contenido ficticio e imágenes de muestra, que tenés que reemplazar por las tuyas.
        </p>
      </LegalSection>
      <LegalSection title="3. Precios y pago">
        <p>
          Los precios están expresados en pesos argentinos y son precios finales. Se pagan a través de {site.paymentProvider} con los medios que
          esa plataforma tenga disponibles; las cuotas y sus costos dependen de tu tarjeta y de las promociones vigentes. Los planes de Framer o
          Shopify y los servicios de terceros no están incluidos. Emitimos la factura correspondiente por cada compra.
        </p>
      </LegalSection>
      <LegalSection title="4. Entrega">
        <p>Cuando el pago se acredita, el acceso se envía automáticamente por email. Si no lo recibís en una hora, revisá la carpeta de spam y escribinos.</p>
      </LegalSection>
      <LegalSection title="5. Licencia, arrepentimiento y reembolsos">
        <p>
          El uso de las plantillas se rige por la <Link href="/licencia" className="underline underline-offset-4">Licencia de uso</Link>. Podés
          ejercer tu derecho de arrepentimiento desde el <Link href="/arrepentimiento" className="underline underline-offset-4">botón de arrepentimiento</Link>.
          Los reembolsos siguen la <Link href="/reembolsos" className="underline underline-offset-4">política de reembolsos</Link>.
        </p>
      </LegalSection>
      <LegalSection title="6. Uso aceptable">
        <p>No uses el sitio para acceder a datos de otros clientes, evitar el pago, copiar o redistribuir plantillas, ni para interferir con el servicio.</p>
      </LegalSection>
      <LegalSection title="7. Garantía y responsabilidad">
        <p>
          Las plantillas se entregan tal como se describen en sus fichas. Nada de lo dispuesto en estos términos limita los derechos que te otorgan la
          Ley 24.240 de Defensa del Consumidor y el Código Civil y Comercial de la Nación.
        </p>
      </LegalSection>
      <LegalSection title="8. Cambios">
        <p>Podemos actualizar estos términos. A cada compra se le aplica la versión vigente al momento de realizarla.</p>
      </LegalSection>
      <LegalSection title="9. Ley aplicable y reclamos">
        <p>
          Se aplican las leyes de la República Argentina. Podés hacer reclamos ante la autoridad de Defensa del Consumidor desde la{" "}
          <a href={site.legal.consumerComplaintsUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Ventanilla Única Federal</a>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
