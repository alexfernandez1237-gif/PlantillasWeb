import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/store/legal";
import { site } from "@/data/site";
import { seller } from "@/lib/legal";

export const metadata: Metadata = { title: "Política de privacidad", description: "Qué datos personales recopila Plinto, para qué los usa y cuáles son tus derechos.", alternates: { canonical: "/privacidad" } };

export default function PrivacidadPage() {
  return (
    <LegalPage title="Política de privacidad" intro={`En ${site.name} recopilamos la menor cantidad posible de datos personales. Esta política explica qué datos tratamos, para qué, quién los procesa y cómo ejercer tus derechos (Ley 25.326 de Protección de los Datos Personales).`}>
      <LegalSection title="1. Responsable">
        <p>{seller.name} · CUIT {seller.cuit} · {seller.address}. Contacto: {site.email}.</p>
      </LegalSection>
      <LegalSection title="2. Qué datos recopilamos">
        <ul>
          <li><strong>Formulario de contacto y de arrepentimiento</strong>: nombre, email y mensaje, para responderte.</li>
          <li><strong>Compras</strong>: email, número de pedido y productos comprados, para entregarte las plantillas, facturar y darte soporte. Los datos de tu tarjeta los procesa {site.paymentProvider}; nosotros nunca los vemos.</li>
          <li><strong>Carrito</strong>: las plantillas que agregás se guardan en tu propio navegador, no en nuestros servidores.</li>
          <li><strong>Registros técnicos</strong>: datos como la dirección IP, que se conservan por poco tiempo por seguridad y para prevenir abusos.</li>
        </ul>
      </LegalSection>
      <LegalSection title="3. Para qué los usamos">
        <p>Para cumplir la compra (entrega, factura y soporte), por seguridad y, solo si lo aceptás expresamente, para enviarte novedades. No vendemos ni cedemos tus datos.</p>
      </LegalSection>
      <LegalSection title="4. Quién más los procesa">
        <ul>
          <li><strong>{site.paymentProvider}</strong>: procesa los pagos.</li>
          <li><strong>Proveedor de email</strong>: envía los emails de entrega y las respuestas.</li>
          <li><strong>Proveedor de hosting</strong>: aloja este sitio.</li>
        </ul>
        <p>Algunos de estos proveedores pueden procesar datos fuera de la Argentina, con las garantías adecuadas.</p>
      </LegalSection>
      <LegalSection title="5. Cookies">
        <p>Este sitio no usa cookies publicitarias ni de seguimiento. Si en el futuro sumamos estadísticas o píxeles publicitarios, vamos a actualizar esta política y pedir tu consentimiento cuando corresponda.</p>
      </LegalSection>
      <LegalSection title="6. Tus derechos">
        <p>
          Podés pedir acceso, rectificación, actualización o supresión de tus datos escribiendo a {site.email}. El acceso es gratuito en intervalos
          no menores a seis meses, salvo que acredites un interés legítimo (art. 14, inc. 3, Ley 25.326).
        </p>
        <p>
          La AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA, en su carácter de Órgano de Control de la Ley N° 25.326, tiene la atribución de atender las
          denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por incumplimiento de las normas vigentes en materia de
          protección de datos personales.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
