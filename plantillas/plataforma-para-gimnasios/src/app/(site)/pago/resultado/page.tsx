import type { Metadata } from "next";
import Link from "next/link";
import { and, eq } from "drizzle-orm";
import { CircleCheck, Clock, TriangleAlert } from "lucide-react";
import { getDb, schema as s } from "@/db";
import { requireUser } from "@/server/auth";
import { formatMoney } from "@/lib/pricing";
import { buttonClass } from "@/components/ui/button";

export const metadata: Metadata = { title: "Estado del pago", robots: { index: false } };

/** Muestra el estado REAL del pago según la base (lo actualiza el webhook), no lo que diga la URL. */
export default async function PaymentResultPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams;
  const { user, tenant } = await requireUser();
  const db = await getDb();
  const [payment] = ref && /^[0-9a-f-]{36}$/.test(ref) ? await db.select().from(s.payments).where(and(eq(s.payments.id, ref), eq(s.payments.tenantId, tenant.id), eq(s.payments.userId, user.id))) : [];
  const st = tenant.settings;
  const state = payment?.status ?? "unknown";
  const view =
    state === "approved"
      ? { icon: CircleCheck, tone: "text-ok", title: "¡Pago acreditado!", text: "Tu membresía ya está activa. Te enviamos el comprobante a la app." }
      : state === "pending"
        ? { icon: Clock, tone: "text-warn", title: "Estamos esperando la confirmación", text: "Mercado Pago todavía no confirmó el pago. Actualizá esta página en unos minutos: la membresía se activa sola cuando se acredite." }
        : { icon: TriangleAlert, tone: "text-danger", title: "El pago no se completó", text: "No se acreditó ningún cobro. Podés intentarlo de nuevo o elegir pagar en recepción." };
  const Icon = view.icon;
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <Icon className={`mx-auto size-14 ${view.tone}`} />
      <h1 className="display mt-6 text-4xl md:text-5xl">{view.title}</h1>
      <p className="mt-4 text-muted">{view.text}</p>
      {payment && <p className="num mt-6 text-2xl font-semibold">{formatMoney(payment.amountCents, payment.currency, st.locale)}</p>}
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/app/membresia" className={buttonClass("primary", "lg")}>
          Ver mi membresía
        </Link>
        {state !== "approved" && (
          <Link href="/membresias" className={buttonClass("outline", "lg")}>
            Volver a los planes
          </Link>
        )}
      </div>
    </div>
  );
}
