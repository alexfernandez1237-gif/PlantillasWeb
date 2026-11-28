import Link from "next/link";
import { and, asc, desc, eq, gte, inArray } from "drizzle-orm";
import { ArrowRight, CalendarDays, ChevronRight, Flame, Play, QrCode, Scale, Sparkles, Trophy, UsersRound } from "lucide-react";
import { getDb, schema as s } from "@/db";
import { requireMember } from "@/server/access";
import { getInProgressSession, getMuscleLoad, getPersonalRecords, getSessionsList, getWeights, getWeeklyVolume, nextRoutineDay } from "@/server/queries/member";
import { startWorkoutAction } from "@/server/actions/workout";
import { addDays, diffDays } from "@/lib/dates";
import { weekStreak } from "@/lib/analytics";
import { Badge, Card, Progress, SectionTitle, Stat } from "@/components/ui/primitives";
import { buttonClass } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/form";
import { LineChart, Sparkline } from "@/components/viz/charts";
import { MuscleMap } from "@/components/viz/muscle-map";
import { compact, dateLabel, dayTimeLabel, kg } from "@/components/app/format";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ bienvenida?: string; demo?: string; funcion?: string }> }) {
  const sp = await searchParams;
  const { user, tenant, membership, entitlements } = await requireMember();
  const tz = tenant.settings.timezone;
  const today = membership.today;
  const db = await getDb();
  const [inProgress, next, sessions, weights, weekly, prs, muscle] = await Promise.all([
    getInProgressSession(tenant, user.id),
    nextRoutineDay(tenant, user.id),
    getSessionsList(tenant, user.id, 120),
    getWeights(tenant, user.id),
    getWeeklyVolume(tenant, user.id, 2),
    getPersonalRecords(tenant, user.id),
    getMuscleLoad(tenant, user.id, 7),
  ]);
  const now = new Date();
  const [bookings, appointment] = await Promise.all([
    db
      .select({ session: s.classSessions, type: s.classTypes })
      .from(s.classBookings)
      .innerJoin(s.classSessions, eq(s.classSessions.id, s.classBookings.sessionId))
      .innerJoin(s.classTypes, eq(s.classTypes.id, s.classSessions.classTypeId))
      .where(and(eq(s.classBookings.tenantId, tenant.id), eq(s.classBookings.userId, user.id), eq(s.classBookings.status, "booked"), gte(s.classSessions.startsAt, now)))
      .orderBy(asc(s.classSessions.startsAt))
      .limit(3),
    db
      .select({ a: s.trainerAppointments, trainer: s.users.name })
      .from(s.trainerAppointments)
      .innerJoin(s.users, eq(s.users.id, s.trainerAppointments.trainerId))
      .where(and(eq(s.trainerAppointments.tenantId, tenant.id), eq(s.trainerAppointments.userId, user.id), inArray(s.trainerAppointments.status, ["requested", "confirmed"]), gte(s.trainerAppointments.startsAt, now)))
      .orderBy(asc(s.trainerAppointments.startsAt))
      .limit(1),
  ]);
  const notifications = await db.select().from(s.notifications).where(and(eq(s.notifications.tenantId, tenant.id), eq(s.notifications.userId, user.id))).orderBy(desc(s.notifications.createdAt)).limit(3);

  // Estadísticas
  const weekStart = addDays(today, 1 - ((new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7));
  const thisWeek = sessions.filter((x) => x.date >= weekStart).length;
  const streak = weekStreak(sessions.map((x) => x.date), today);
  const vol7 = sessions.filter((x) => x.date > addDays(today, -7)).reduce((a, x) => a + (x.volume ?? 0), 0);
  const volPrev7 = sessions.filter((x) => x.date <= addDays(today, -7) && x.date > addDays(today, -14)).reduce((a, x) => a + (x.volume ?? 0), 0);
  const volDelta = volPrev7 ? Math.round(((vol7 - volPrev7) / volPrev7) * 100) : null;
  const w90 = weights.filter((w) => w.date >= addDays(today, -90));
  const lastW = weights.at(-1);
  const w30 = weights.filter((w) => w.date <= addDays(today, -30)).at(-1);
  const wDelta = lastW && w30 ? Math.round((lastW.weightKg - w30.weightKg) * 10) / 10 : null;
  const m = membership.active;
  const daysLeft = m ? diffDays(m.m.endsAt, today) + 1 : 0;
  const totalDays = m ? diffDays(m.m.endsAt, m.m.startsAt) + 1 : 1;
  const firstName = user.name.replace(" (demo)", "").split(" ")[0];
  const greeting = (() => {
    const h = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: tz }).format(now));
    return h < 12 ? "Buen día" : h < 20 ? "Buenas tardes" : "Buenas noches";
  })();
  void weekly;

  return (
    <div className="space-y-6 md:space-y-8">
      {(sp.demo || sp.bienvenida) && (
        <div className="flex items-start gap-3 rounded-card border border-accent/40 bg-accent/8 p-4 text-sm">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-accent" />
          {sp.demo ? (
            <p>
              <strong>Esta es tu copia de la demo.</strong> Tiene 4 meses de historial ficticio para que pruebes todo: registrar pesos, armar rutinas, entrenar, reservar clases. Se borra sola en 24 horas.
            </p>
          ) : (
            <p>
              <strong>¡Bienvenido/a!</strong> Completá tu perfil y elegí una membresía para empezar.{" "}
              <Link href="/membresias" className="font-semibold text-accent underline">
                Ver planes
              </Link>
            </p>
          )}
        </div>
      )}
      {sp.funcion === "no-disponible" && <p className="rounded-card bg-warn/10 p-4 text-sm text-warn">Esa sección no está habilitada en este gimnasio.</p>}

      <div>
        <p className="text-sm text-muted">{dateLabel(today, { weekday: "long", day: "numeric", month: "long" })}</p>
        <h1 className="display mt-1 text-3xl md:text-5xl">
          {greeting}, {firstName}.
        </h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        {/* Hoy toca */}
        <Card className="relative overflow-hidden p-5 md:p-7">
          <div className="grid-bg absolute inset-0 opacity-30 [mask-image:linear-gradient(to_left,black,transparent)]" aria-hidden />
          <div className="relative">
            {inProgress ? (
              <>
                <Badge tone="accent">
                  <span className="size-1.5 animate-pulse rounded-full bg-accent" /> En curso
                </Badge>
                <h2 className="display mt-4 text-3xl md:text-4xl">{inProgress.title}</h2>
                <p className="mt-2 text-sm text-muted">Empezaste {dayTimeLabel(inProgress.startedAt, tz)}. Tus series ya están guardadas.</p>
                <Link href={`/app/entrenar/${inProgress.id}`} className={buttonClass("primary", "lg", "mt-6")}>
                  <Play className="size-4" /> Continuar entrenamiento
                </Link>
              </>
            ) : next && entitlements.routines ? (
              <>
                <p className="eyebrow text-accent">Hoy toca</p>
                <h2 className="display mt-3 text-3xl md:text-4xl">{next.day.name}</h2>
                <p className="mt-2 text-sm text-muted">
                  {next.routine.name} · {next.exerciseCount} ejercicios · ~{next.routine.sessionMinutes} min
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  <form action={startWorkoutAction}>
                    <input type="hidden" name="dayId" value={next.day.id} />
                    <SubmitButton size="lg" pendingText="Preparando…">
                      <Play className="size-4" /> Empezar entrenamiento
                    </SubmitButton>
                  </form>
                  <Link href={`/app/rutinas/${next.routine.id}`} className={buttonClass("outline", "lg")}>
                    Ver rutina
                  </Link>
                </div>
              </>
            ) : entitlements.routines ? (
              <>
                <p className="eyebrow text-accent">Empezá a entrenar</p>
                <h2 className="display mt-3 text-3xl">Elegí tu rutina</h2>
                <p className="mt-2 text-sm text-muted">Armá una a tu medida o sumá una de la biblioteca del gimnasio.</p>
                <Link href="/app/rutinas" className={buttonClass("primary", "lg", "mt-6")}>
                  Ir a rutinas <ArrowRight className="size-4" />
                </Link>
              </>
            ) : (
              <>
                <p className="eyebrow text-accent">Rutinas y modo entrenamiento</p>
                <h2 className="display mt-3 text-3xl">Disponible en planes Pro y Elite</h2>
                <p className="mt-2 text-sm text-muted">Con tu plan actual podés seguir tu peso, medidas y composición corporal.</p>
                <Link href="/membresias" className={buttonClass("primary", "lg", "mt-6")}>
                  Ver planes
                </Link>
              </>
            )}
          </div>
        </Card>

        {/* Membresía */}
        <Card className="flex flex-col justify-between p-5 md:p-6">
          {m ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted">Membresía</p>
                  <p className="display mt-1 text-2xl">Plan {m.plan.name}</p>
                </div>
                <Badge tone={daysLeft <= 7 ? "warn" : "ok"}>{daysLeft <= 7 ? "Vence pronto" : "Activa"}</Badge>
              </div>
              <div className="mt-5">
                <div className="mb-2 flex justify-between text-xs text-muted">
                  <span>{daysLeft} días restantes</span>
                  <span>Vence {dateLabel(m.m.endsAt)}</span>
                </div>
                <Progress value={(daysLeft / totalDays) * 100} tone={daysLeft <= 7 ? "warn" : "accent"} />
              </div>
              <div className="mt-5 flex gap-2">
                <Link href="/app/perfil#credencial" className={buttonClass("secondary", "sm", "flex-1")}>
                  <QrCode className="size-4" /> Credencial
                </Link>
                <Link href="/app/membresia" className={buttonClass("ghost", "sm", "flex-1")}>
                  {daysLeft <= 7 ? "Renovar" : "Detalle"}
                </Link>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm text-muted">Membresía</p>
              <p className="display mt-1 text-2xl">{membership.pending ? "Pendiente de pago" : "Sin membresía activa"}</p>
              <p className="mt-2 text-sm text-muted">{membership.pending ? `Plan ${membership.pending.plan.name}: se activa cuando se registre el pago.` : "Elegí un plan para reservar clases y entrenar con tu rutina."}</p>
              <Link href={membership.pending ? "/app/membresia" : "/membresias"} className={buttonClass("primary", "md", "mt-5")}>
                {membership.pending ? "Ver detalle" : "Elegir plan"}
              </Link>
            </>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <Stat label="Esta semana" value={`${thisWeek} ${thisWeek === 1 ? "entreno" : "entrenos"}`} icon={<Flame className="size-4" />} sub={streak > 0 ? `Racha: ${streak} ${streak === 1 ? "semana" : "semanas"} seguidas` : "Arrancá tu racha hoy"} accent={thisWeek > 0} />
        <Stat label="Volumen 7 días" value={`${compact(vol7)} kg`} sub={volDelta == null ? "Peso × repeticiones" : <span className={volDelta >= 0 ? "text-ok" : "text-warn"}>{volDelta >= 0 ? "▲" : "▼"} {Math.abs(volDelta)}% vs. 7 días anteriores</span>} />
        <Stat
          label="Peso actual"
          value={lastW ? kg(lastW.weightKg) : "—"}
          icon={<Scale className="size-4" />}
          sub={
            <div className="flex items-end justify-between gap-2">
              <span>{wDelta != null ? `${wDelta > 0 ? "+" : ""}${wDelta.toLocaleString("es-AR")} kg en 30 días` : "Registrá tu peso"}</span>
              <Sparkline values={w90.slice(-20).map((w) => w.weightKg)} width={70} height={26} />
            </div>
          }
        />
        <Stat label="Récords" value={prs.length} icon={<Trophy className="size-4" />} sub="Ejercicios con marca personal" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Card className="p-5 md:p-6">
          <SectionTitle
            title="Evolución del peso · 90 días"
            action={
              <Link href="/app/peso" className="flex items-center text-xs text-muted hover:text-fg">
                Ver todo <ChevronRight className="size-4" />
              </Link>
            }
          />
          {w90.length > 1 ? (
            <LineChart
              series={[{ id: "w", label: "Peso", points: w90.map((w) => ({ x: w.date, y: w.weightKg })), area: true }]}
              goal={user.goalWeightKg ? { y: user.goalWeightKg, label: `Meta ${user.goalWeightKg.toLocaleString("es-AR")} kg` } : null}
              unit="kg"
              height={220}
              ariaLabel="Evolución del peso en los últimos 90 días"
              showTable={false}
            />
          ) : (
            <p className="py-10 text-center text-sm text-muted">Registrá tu peso para ver la evolución.</p>
          )}
        </Card>
        <Card className="p-5 md:p-6">
          <SectionTitle title="Músculos trabajados · 7 días" />
          <MuscleMap values={muscle.normalized} mode="heat" className="h-72" details={Object.fromEntries(Object.entries(muscle.load).map(([k, v]) => [k, `${Math.round((v ?? 0) * 10) / 10} series`]))} label="Músculos trabajados en los últimos 7 días" />
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5">
          <SectionTitle title="Próximas reservas" action={<Link href="/app/clases" className="text-xs text-muted hover:text-fg">Clases</Link>} />
          {bookings.length || appointment[0] ? (
            <ul className="space-y-2">
              {appointment[0] && (
                <li className="flex items-center gap-3 rounded-btn bg-surface-2/60 p-3">
                  <UsersRound className="size-4 shrink-0 text-accent" />
                  <div className="min-w-0 text-sm">
                    <p className="truncate font-medium">Turno con {appointment[0].trainer}</p>
                    <p className="text-xs text-muted">
                      {dayTimeLabel(appointment[0].a.startsAt, tz)} · {appointment[0].a.status === "confirmed" ? "Confirmado" : "A confirmar"}
                    </p>
                  </div>
                </li>
              )}
              {bookings.map((b) => (
                <li key={b.session.id} className="flex items-center gap-3 rounded-btn bg-surface-2/60 p-3">
                  <span className="size-2.5 shrink-0 rounded-full" style={{ background: b.type.color }} aria-hidden />
                  <div className="min-w-0 text-sm">
                    <p className="truncate font-medium">{b.type.name}</p>
                    <p className="text-xs text-muted">{dayTimeLabel(b.session.startsAt, tz)}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-sm text-muted">No tenés reservas.</p>
          )}
        </Card>
        <Card className="p-5">
          <SectionTitle title="Últimos récords" action={<Link href="/app/progreso" className="text-xs text-muted hover:text-fg">Progreso</Link>} />
          {prs.length ? (
            <ul className="divide-y divide-line">
              {[...prs].sort((a, b) => b.lastDate.localeCompare(a.lastDate)).slice(0, 4).map((p) => (
                <li key={p.exerciseId} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="truncate">{p.name}</span>
                  <span className="num shrink-0 font-semibold">{kg(p.bestE1rm)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-sm text-muted">Tus récords aparecen acá cuando entrenes.</p>
          )}
          <p className="mt-2 text-[11px] text-muted">1RM estimado (fórmula de Epley).</p>
        </Card>
        <Card className="p-5">
          <SectionTitle title="Novedades" action={<Link href="/app/notificaciones" className="text-xs text-muted hover:text-fg">Ver todas</Link>} />
          {notifications.length ? (
            <ul className="space-y-3">
              {notifications.map((n) => (
                <li key={n.id} className="text-sm">
                  <p className="flex items-center gap-2 font-medium">
                    {!n.readAt && <span className="size-1.5 shrink-0 rounded-full bg-accent" aria-label="Sin leer" />}
                    {n.title}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-muted">{n.body}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-sm text-muted">Sin novedades.</p>
          )}
        </Card>
      </div>

      {sessions[0] && (
        <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-3">
            <CalendarDays className="size-5 text-accent" />
            <div>
              <p className="text-sm font-medium">Último entrenamiento: {sessions[0].title}</p>
              <p className="text-xs text-muted">
                {dateLabel(sessions[0].date, { weekday: "long", day: "numeric", month: "long" })} · {sessions[0].sets} series · {compact(sessions[0].volume ?? 0)} kg
              </p>
            </div>
          </div>
          <Link href={`/app/progreso/${sessions[0].id}`} className={buttonClass("ghost", "sm")}>
            Ver detalle <ChevronRight className="size-4" />
          </Link>
        </Card>
      )}
    </div>
  );
}
