import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, eq, isNull } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { getDb, schema as s } from "@/db";
import { requireStaffPage } from "@/server/staff";
import { getRoutineFull } from "@/server/queries/routines";
import { saveLibraryRoutineAction } from "@/server/actions/admin/training";
import { RoutineBuilder } from "@/components/app/routine-builder";

export const metadata: Metadata = { title: "Editar rutina" };

export default async function EditLibraryRoutine({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ guardada?: string }> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const { user, tenant } = await requireStaffPage();
  const full = await getRoutineFull(tenant, id, { id: user.id, staff: true });
  if (!full || full.routine.ownerUserId) notFound();
  const db = await getDb();
  const exercises = await db.select().from(s.exercises).where(and(eq(s.exercises.tenantId, tenant.id), isNull(s.exercises.ownerUserId))).orderBy(asc(s.exercises.name));
  const r = full.routine;
  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/admin/rutinas" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> Biblioteca
      </Link>
      <h1 className="display mb-2 text-3xl">Editar rutina de la biblioteca</h1>
      {sp.guardada && <p className="mb-4 text-sm text-ok">Cambios guardados.</p>}
      <p className="mb-6 text-sm text-muted">Los cambios no modifican las copias que ya tienen los socios.</p>
      <RoutineBuilder
        saveAction={saveLibraryRoutineAction}
        basePath="/admin/rutinas"
        routine={{ id: r.id, name: r.name, description: r.description, goal: r.goal, level: r.level, split: r.split, sessionMinutes: r.sessionMinutes }}
        initialDays={full.days.map((d) => ({ name: d.name, focus: d.focus, items: d.items.map(({ item }) => ({ exerciseId: item.exerciseId, sets: item.sets, repsMin: item.repsMin, repsMax: item.repsMax, restSeconds: item.restSeconds, targetWeightKg: item.targetWeightKg, notes: item.notes })) }))}
        exercises={exercises.map((e) => ({ id: e.id, name: e.name, primaryMuscle: e.primaryMuscle, pattern: e.pattern, equipment: e.equipment }))}
      />
    </div>
  );
}
