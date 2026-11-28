import "server-only";
import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import type { Tenant } from "@/server/tenant";
import { todayIn } from "@/lib/dates";

export type MemberRow = { id: string; name: string; email: string; phone: string | null; status: string; created_at: string; is_demo: boolean; plan: string | null; ends_at: string | null; last_end: string | null; pending: number; last_checkin: string | null; state: "activo" | "vencido" | "pendiente" | "sin_plan" | "suspendido" };

/** Listado de socios con su estado de membresía (paginado y filtrable en SQL). */
export async function listMembers(tenant: Tenant, opts: { q?: string; state?: string; page: number; pageSize: number }) {
  const db = await getDb();
  const today = todayIn(tenant.settings.timezone);
  const q = opts.q?.trim() ? `%${opts.q.trim().toLowerCase()}%` : null;
  const state = ["activo", "vencido", "pendiente", "sin_plan", "suspendido"].includes(opts.state ?? "") ? opts.state! : null;
  const base = sql`
    with m as (
      select u.id, u.name, u.email, u.phone, u.status, u.created_at, u.is_demo,
        (select p.name from memberships ms join plans p on p.id = ms.plan_id where ms.user_id = u.id and ms.status = 'active' and ms.starts_at <= ${today} and ms.ends_at >= ${today} order by ms.ends_at desc limit 1) as plan,
        (select max(ms.ends_at) from memberships ms where ms.user_id = u.id and ms.status = 'active' and ms.starts_at <= ${today} and ms.ends_at >= ${today}) as ends_at,
        (select max(ms.ends_at) from memberships ms where ms.user_id = u.id and ms.status in ('active','expired')) as last_end,
        (select count(*)::int from memberships ms where ms.user_id = u.id and ms.status = 'pending') as pending,
        (select max(c.at) from check_ins c where c.user_id = u.id) as last_checkin
      from users u
      where u.tenant_id = ${tenant.id} and u.role = 'member' and u.email not like 'eliminada-%'
        and (u.is_demo = false or u.demo_expires_at is null)
        ${q ? sql`and (lower(u.name) like ${q} or lower(u.email) like ${q} or coalesce(u.phone,'') like ${q})` : sql``}
    ), s as (
      select *, case
        when status = 'suspended' then 'suspendido'
        when plan is not null then 'activo'
        when pending > 0 then 'pendiente'
        when last_end is not null then 'vencido'
        else 'sin_plan' end as state
      from m
    )`;
  const rows = await db.execute(sql`${base} select * from s ${state ? sql`where state = ${state}` : sql``} order by name asc limit ${opts.pageSize} offset ${(opts.page - 1) * opts.pageSize}`);
  const counts = await db.execute(sql`${base} select state, count(*)::int as n from s group by state`);
  return { rows: (rows as unknown as { rows: MemberRow[] }).rows, counts: Object.fromEntries((counts as unknown as { rows: { state: string; n: number }[] }).rows.map((r) => [r.state, r.n])) as Record<string, number> };
}
