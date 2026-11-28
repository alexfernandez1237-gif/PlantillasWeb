import type { Metadata } from "next";
import Link from "next/link";
import { and, asc, eq, isNull, sql } from "drizzle-orm";
import { Copy, Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import { getDb, schema as s } from "@/db";
import { requireStaffPage } from "@/server/staff";
import { isAdmin } from "@/server/auth";
import { createLibraryRoutineAction, deleteLibraryRoutineAction, duplicateLibraryRoutineAction, togglePublishAction } from "@/server/actions/admin/training";
import { GOALS, LEVELS, SPLITS } from "@/data/muscles";
import { Badge, Card, PageHeader } from "@/components/ui/primitives";
import { ConfirmSubmit, SubmitButton } from "@/components/ui/form";

export const metadata: Metadata = { title: "Rutinas" };

export default async function LibraryRoutines() {
  const { user, tenant } = await requireStaffPage();
  const db = await getDb();
  const rows = await db
    .select({ r: s.routines, copies: sql<number>`(select count(*)::int from routines c where c.source_routine_id = ${sql.raw('"routines"."id"')})` })
    .from(s.routines)
    .where(and(eq(s.routines.tenantId, tenant.id), isNull(s.routines.ownerUserId)))
    .orderBy(asc(s.routines.name));
  return (
    <div>
      <PageHeader
        eyebrow="Entrenamiento"
        title="Biblioteca de rutinas"
        description="Las rutinas publicadas aparecen en la app para que los socios las sumen. También las podés asignar desde la ficha de cada socio."
        actions={
          <form action={createLibraryRoutineAction}>
            <SubmitButton>
              <Plus className="size-4" /> Nueva rutina
            </SubmitButton>
          </form>
        }
      />
      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {rows.map(({ r, copies }) => (
          <li key={r.id}>
            <Card className="flex h-full flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <Link href={`/admin/rutinas/${r.id}`} className="font-semibold hover:text-accent">
                  {r.name}
                </Link>
                {r.published ? <Badge tone="ok">Publicada</Badge> : <Badge>Borrador</Badge>}
              </div>
              <p className="mt-1 text-xs text-muted">
                {SPLITS[r.split as keyof typeof SPLITS] ?? r.split} · {r.daysPerWeek} días · {GOALS[r.goal as keyof typeof GOALS] ?? r.goal} · {LEVELS[r.level]}
              </p>
              <p className="mt-3 flex-1 text-xs text-muted">{copies} socios la usan</p>
              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-line pt-3">
                <Link href={`/admin/rutinas/${r.id}`} className="rounded-btn border border-line px-3 py-1.5 text-xs hover:border-fg/40">
                  Editar
                </Link>
                <form action={togglePublishAction}>
                  <input type="hidden" name="id" value={r.id} />
                  <SubmitButton size="sm" variant="ghost">
                    {r.published ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />} {r.published ? "Ocultar" : "Publicar"}
                  </SubmitButton>
                </form>
                <form action={duplicateLibraryRoutineAction}>
                  <input type="hidden" name="id" value={r.id} />
                  <SubmitButton size="sm" variant="ghost">
                    <Copy className="size-3.5" /> Duplicar
                  </SubmitButton>
                </form>
                {isAdmin(user.role) && (
                  <form action={deleteLibraryRoutineAction} className="ml-auto">
                    <input type="hidden" name="id" value={r.id} />
                    <ConfirmSubmit confirm={`¿Eliminar "${r.name}" de la biblioteca? Las copias de los socios no se borran.`} variant="ghost">
                      <Trash2 className="size-3.5" />
                      <span className="sr-only">Eliminar</span>
                    </ConfirmSubmit>
                  </form>
                )}
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
