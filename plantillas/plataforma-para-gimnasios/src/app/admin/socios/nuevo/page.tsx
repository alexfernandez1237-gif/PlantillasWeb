import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdminPage } from "@/server/staff";
import { createMemberAction } from "@/server/actions/admin/members";
import { ActionForm } from "@/components/ui/action-form";
import { SubmitButton } from "@/components/ui/form";
import { Card, Label, PageHeader } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Nuevo socio" };

export default async function NewMemberPage() {
  await requireAdminPage();
  return (
    <div className="max-w-xl">
      <Link href="/admin/socios" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> Socios
      </Link>
      <PageHeader eyebrow="Socios" title="Nuevo socio" description="Se genera una contraseña temporal que vas a ver una sola vez. Después podés registrar su primer pago." />
      <Card className="p-5 md:p-6">
        <ActionForm action={createMemberAction} className="space-y-4" persist resetOnSuccess>
          <div>
            <Label htmlFor="name">Nombre y apellido</Label>
            <input id="name" name="name" required className="field" />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <input id="email" name="email" type="email" required className="field" />
          </div>
          <div>
            <Label htmlFor="phone" hint="Opcional">
              Teléfono
            </Label>
            <input id="phone" name="phone" className="field" />
          </div>
          <SubmitButton>Crear socio</SubmitButton>
        </ActionForm>
      </Card>
    </div>
  );
}
