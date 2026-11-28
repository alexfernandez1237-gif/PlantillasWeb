import type { Metadata } from "next";
import { getTenant } from "@/server/tenant";
import { LegalPage } from "@/components/site/legal";

export const metadata: Metadata = { title: "Política de privacidad" };

export default async function PrivacyPage() {
  const t = await getTenant();
  const name = t.settings.legal.businessName || t.settings.brand.name;
  return (
    <LegalPage title="Política de privacidad" updated="28 de noviembre de 2026">
      <p>
        {name} trata tus datos personales según la Ley 25.326 de Protección de los Datos Personales. <strong>Texto modelo:</strong> el gimnasio debe completarlo con sus datos y revisarlo antes de publicarlo.
      </p>
      <h2>Qué datos guardamos</h2>
      <ul>
        <li>De cuenta: nombre, email, teléfono y contraseña (guardada cifrada con un algoritmo de un solo sentido).</li>
        <li>De entrenamiento: rutinas, series, cargas, asistencia, reservas y turnos.</li>
        <li>De salud y cuerpo (datos sensibles): peso, medidas, evaluaciones y fotos de progreso. Solo los cargás si querés.</li>
        <li>De pagos: plan, monto, fecha y estado. Los datos de tarjeta los procesa Mercado Pago; nosotros no los vemos ni los guardamos.</li>
      </ul>
      <h2>Fotos de progreso</h2>
      <ul>
        <li>Se guardan en un almacenamiento privado, sin enlaces públicos. Se les quitan los metadatos (como la ubicación) al subirlas.</li>
        <li>Solo las ves vos. El staff autorizado puede verlas únicamente si activás el permiso en tu perfil, y cada acceso queda registrado.</li>
        <li>Podés borrarlas cuando quieras.</li>
      </ul>
      <h2>Para qué los usamos</h2>
      <p>Para darte el servicio (acceso, reservas, seguimiento), administrar tu membresía y, si lo aceptás, enviarte recordatorios. No vendemos ni cedemos tus datos.</p>
      <h2>Tus derechos</h2>
      <p>
        Podés acceder, rectificar y suprimir tus datos escribiendo a {t.settings.contact.email}. La Agencia de Acceso a la Información Pública, en su carácter de órgano de control de la Ley 25.326, tiene la atribución de atender las denuncias y reclamos que se interpongan con relación al
        incumplimiento de las normas sobre protección de datos personales.
      </p>
      <h2>Cookies</h2>
      <p>Usamos solo una cookie técnica para mantener tu sesión iniciada. No usamos cookies de publicidad.</p>
    </LegalPage>
  );
}
