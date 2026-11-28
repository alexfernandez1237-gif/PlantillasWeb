import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, gte } from "drizzle-orm";
import { getDb, schema as s } from "@/db";
import { requireStaffPage } from "@/server/staff";
import { todayIn, zonedToUtc } from "@/lib/dates";
import { Card, PageHeader, SectionTitle } from "@/components/ui/primitives";
import { CheckIn } from "@/components/admin/checkin";
import { timeLabel } from "@/components/app/format";

export const metadata: Metadata = { title: "Check-in" };

export default async function CheckInPage() {
  const { tenant } = await requireStaffPage();
  const tz = tenant.settings.timezone;
  const db = await getDb();
  const today = await db
    .select({ at: s.checkIns.at, name: s.users.name, id: s.users.id })
    .from(s.checkIns)
    .innerJoin(s.users, eq(s.users.id, s.checkIns.userId))
    .where(and(eq(s.checkIns.tenantId, tenant.id), gte(s.checkIns.at, zonedToUtc(todayIn(tz), "00:00", tz))))
    .orderBy(desc(s.checkIns.at))
    .limit(60);
  return (
    <div className="space-y-4">
      <PageHeader eyebrow="Recepción" title="Check-in" description="Escaneá la credencial QR del socio. El código vence a los pocos minutos, así que una captura de pantalla no sirve." />
      <CheckIn />
      <Card className="p-5">
        <SectionTitle title={`Ingresos de hoy · ${today.length}`} />
        <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
          {today.map((c, i) => (
            <li key={i} className="flex justify-between border-b border-line py-2 text-sm">
              <Link href={`/admin/socios/${c.id}`} className="hover:text-accent">
                {c.name}
              </Link>
              <span className="num text-muted">{timeLabel(c.at, tz)}</span>
            </li>
          ))}
          {today.length === 0 && <li className="py-2 text-sm text-muted">Todavía no hubo ingresos hoy.</li>}
        </ul>
      </Card>
    </div>
  );
}
