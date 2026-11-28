import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq } from "drizzle-orm";
import { Lock, ShieldCheck, Trash2 } from "lucide-react";
import { getDb, schema as s } from "@/db";
import { requireFeature } from "@/server/access";
import { deletePhotoAction } from "@/server/actions/photos";
import { Card, EmptyState, PageHeader, SectionTitle } from "@/components/ui/primitives";
import { ConfirmSubmit } from "@/components/ui/form";
import { PhotoCompare, PhotoUpload } from "@/components/app/photo-tools";
import { POSES } from "@/lib/poses";
import { dateLabel } from "@/components/app/format";

export const metadata: Metadata = { title: "Fotos de progreso" };

export default async function PhotosPage() {
  const { user, tenant, membership } = await requireFeature("progressPhotos");
  const db = await getDb();
  const photos = await db.select().from(s.progressPhotos).where(and(eq(s.progressPhotos.tenantId, tenant.id), eq(s.progressPhotos.userId, user.id))).orderBy(desc(s.progressPhotos.date));
  const dates = [...new Set(photos.map((p) => p.date))];
  return (
    <div>
      <PageHeader eyebrow="Cuerpo" title="Fotos de progreso" description="Sacate fotos cada 2–4 semanas, con la misma luz, ropa y distancia. Las comparás lado a lado." />
      <p className="mb-6 flex items-start gap-3 rounded-card border border-line bg-surface p-4 text-sm">
        <Lock className="mt-0.5 size-4 shrink-0 text-accent" />
        <span>
          <strong>Tus fotos son privadas.</strong> Se guardan sin enlaces públicos y sin metadatos (ubicación, cámara).{" "}
          {user.sharePhotosWithStaff ? "Autorizaste a la administración del gimnasio a verlas; cada acceso queda registrado." : "Nadie del gimnasio puede verlas."}{" "}
          <Link href="/app/perfil#privacidad" className="text-accent underline">
            Cambiar permiso
          </Link>
        </span>
      </p>
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card className="p-5 md:p-6">
            <SectionTitle title="Comparar" />
            <PhotoCompare photos={photos.map((p) => ({ id: p.id, date: p.date, pose: p.pose }))} />
          </Card>
          <Card className="p-5 md:p-6">
            <SectionTitle title={`Todas las fotos · ${photos.length}`} />
            {photos.length === 0 ? (
              <EmptyState icon={<ShieldCheck className="size-5" />} title="Todavía no subiste fotos" text="La primera foto es tu punto de partida." />
            ) : (
              <div className="space-y-5">
                {dates.map((d) => (
                  <div key={d}>
                    <p className="mb-2 text-sm text-muted">{dateLabel(d, { day: "numeric", month: "long", year: "numeric" })}</p>
                    <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
                      {photos
                        .filter((p) => p.date === d)
                        .map((p) => (
                          <li key={p.id} className="group relative overflow-hidden rounded-btn border border-line bg-bg">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={`/api/fotos/${p.id}`} alt={`${POSES[p.pose]} — ${p.date}`} loading="lazy" className="aspect-[3/4] w-full object-cover" />
                            <span className="absolute bottom-1 left-1 rounded bg-bg/80 px-1.5 py-0.5 text-[10px]">{POSES[p.pose]}</span>
                            <form action={deletePhotoAction} className="absolute right-1 top-1">
                              <input type="hidden" name="id" value={p.id} />
                              <ConfirmSubmit confirm="¿Borrar esta foto? No se puede recuperar." variant="ghost" className="size-7 rounded-full bg-bg/80 p-0">
                                <Trash2 className="size-3.5" />
                                <span className="sr-only">Borrar foto</span>
                              </ConfirmSubmit>
                            </form>
                          </li>
                        ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
        <Card className="h-fit p-5">
          <SectionTitle title="Nueva foto" />
          <PhotoUpload today={membership.today} />
        </Card>
      </div>
    </div>
  );
}
