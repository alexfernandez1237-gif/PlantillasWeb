import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/store/legal";
import { site } from "@/data/site";

export const metadata: Metadata = { title: "Licencia de uso", description: "Qué podés hacer con una plantilla de Plinto: licencias Estándar, Estudio y Tienda, explicadas en criollo.", alternates: { canonical: "/licencia" } };

export default function LicenciaPage() {
  return (
    <LegalPage title="Licencia de uso" intro={`Cuando comprás una plantilla de ${site.name}, comprás una licencia para usarla, no la plantilla en sí. Acá te explicamos, sin vueltas, qué permite cada licencia.`}>
      <LegalSection title="1. Definiciones">
        <ul>
          <li><strong>Plantilla</strong>: el diseño, la estructura, el código, los componentes, los textos y la documentación que vendemos, entregados como link de Framer o como archivo de tema.</li>
          <li><strong>Sitio final</strong>: una web hecha con la plantilla, con tu contenido o el de tu cliente.</li>
          <li><strong>Licenciatario</strong>: la persona o empresa que compró la licencia.</li>
        </ul>
      </LegalSection>
      <LegalSection title="2. Licencia Estándar">
        <ul>
          <li>Podés usar la plantilla para hacer <strong>un</strong> sitio final, propio o para un cliente.</li>
          <li>Se permite el uso comercial y podés modificarla todo lo que quieras.</li>
          <li>Si hacés el sitio para un cliente, le podés transferir la web terminada. El cliente no recibe una licencia para reutilizar la plantilla en otros sitios.</li>
        </ul>
      </LegalSection>
      <LegalSection title="3. Licencia Estudio">
        <ul>
          <li>Podés usar la plantilla para hacer sitios finales <strong>ilimitados</strong> para tus clientes.</li>
          <li>Vale para un estudio o empresa de hasta cinco personas que trabajen con la plantilla.</li>
          <li>Incluye el kit de entrega para cada proyecto.</li>
        </ul>
      </LegalSection>
      <LegalSection title="4. Licencia Tienda (temas de ecommerce)">
        <ul>
          <li>Podés instalar el tema en una tienda online. Una segunda tienda requiere otra licencia.</li>
          <li>Incluye 12 meses de actualizaciones y soporte desde la fecha de compra.</li>
        </ul>
      </LegalSection>
      <LegalSection title="5. Lo que ninguna licencia permite">
        <ul>
          <li>Revender, sublicenciar, compartir o distribuir la plantilla —original o modificada— como plantilla, tema, kit o base para otros.</li>
          <li>Compartir tu link de Framer, el archivo del tema o los links de descarga con personas fuera de la licencia.</li>
          <li>Publicar la plantilla, o algo derivado de ella, en cualquier marketplace.</li>
          <li>Presentar el diseño de la plantilla como propio.</li>
        </ul>
      </LegalSection>
      <LegalSection title="6. Recursos de terceros">
        <p>
          Las tipografías las sirve la plataforma (bibliotecas de fuentes de Framer o Shopify) con sus propias licencias abiertas. Los íconos vienen
          de colecciones de código abierto (MIT, ISC o Apache 2.0). Las imágenes e ilustraciones de las demos son de muestra: reemplazalas por
          contenido sobre el que tengas derechos. Las integraciones (turnos, email, estadísticas) son servicios de terceros con sus propias
          condiciones y planes.
        </p>
      </LegalSection>
      <LegalSection title="7. Propiedad intelectual">
        <p>{site.name} conserva todos los derechos de propiedad intelectual sobre la plantilla (Ley 11.723). Tu contenido —textos, imágenes, datos— sigue siendo tuyo.</p>
      </LegalSection>
      <LegalSection title="8. Actualizaciones y cambio de licencia">
        <p>Las plantillas de Framer tienen actualizaciones gratis mientras el producto exista. Podés pasar de Estándar a Estudio en cualquier momento pagando la diferencia.</p>
      </LegalSection>
      <LegalSection title="9. Fin de la licencia">
        <p>La licencia termina automáticamente si se incumplen estas condiciones, o si la compra se anula por arrepentimiento o reembolso. Los sitios publicados con una licencia válida antes del incumplimiento pueden seguir online.</p>
      </LegalSection>
      <LegalSection title="10. Consultas">
        <p>¿No sabés qué licencia necesitás? Escribinos a <a className="underline underline-offset-4" href={`mailto:${site.email}`}>{site.email}</a> antes de comprar.</p>
      </LegalSection>
    </LegalPage>
  );
}
