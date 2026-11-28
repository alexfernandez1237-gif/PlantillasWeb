import type { Metadata } from "next";
import { requireAdminPage } from "@/server/staff";
import { PageHeader } from "@/components/ui/primitives";
import { BrandEditor } from "@/components/admin/brand-editor";

export const metadata: Metadata = { title: "Marca y colores" };

export default async function BrandPage() {
  const { tenant } = await requireAdminPage();
  return (
    <div>
      <PageHeader eyebrow="Sitio y marca" title="Marca y colores" description="Cambiá el nombre, el logo, los colores y la tipografía. Se aplica al sitio, a la app del socio, al panel, a los emails y al ícono de la app." />
      {tenant.isDemo && <p className="mb-4 rounded-card border border-dashed border-accent/40 p-4 text-sm text-muted">Demo pública: la vista previa funciona, pero no se guarda (la ven todos los visitantes).</p>}
      <BrandEditor settings={tenant.settings} demo={tenant.isDemo} />
    </div>
  );
}
