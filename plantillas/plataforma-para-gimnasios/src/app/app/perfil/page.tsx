import type { Metadata } from "next";
import QRCode from "qrcode";
import { Download, LogOut } from "lucide-react";
import { requireMember } from "@/server/access";
import { credentialToken } from "@/server/credential";
import { changePasswordAction, deleteAccountAction, updatePrivacyAction, updateProfileAction } from "@/server/actions/profile";
import { logoutAction } from "@/server/actions/auth";
import { GOALS } from "@/data/muscles";
import { ActionForm } from "@/components/ui/action-form";
import { SubmitButton } from "@/components/ui/form";
import { Avatar, Badge, Card, Label, PageHeader, SectionTitle } from "@/components/ui/primitives";
import { buttonClass } from "@/components/ui/button";
import { CredentialQr } from "@/components/app/credential";
import { PushToggle } from "@/components/app/push-toggle";
import { dateLabel } from "@/components/app/format";

export const metadata: Metadata = { title: "Perfil" };

export default async function ProfilePage() {
  const { user, tenant, membership } = await requireMember();
  const { token, expiresAt } = credentialToken(tenant.slug, user.id);
  const svg = await QRCode.toString(token, { type: "svg", margin: 0, width: 220, errorCorrectionLevel: "M", color: { dark: "#111111", light: "#ffffff" } });
  const m = membership.active;
  const prefs = user.preferences ?? {};
  const check = "flex items-start gap-3 rounded-btn border border-line p-3 text-sm has-[:checked]:border-accent/50";
  return (
    <div className="space-y-4">
      <PageHeader eyebrow="Cuenta" title="Perfil" />
      <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
        <Card className="p-6 text-center lg:row-span-2" as="section">
          <div id="credencial" className="scroll-mt-24">
            <Avatar name={user.name} size={64} className="mx-auto" />
            <p className="mt-3 text-lg font-semibold">{user.name}</p>
            <p className="text-sm text-muted">{tenant.settings.brand.name}</p>
            <div className="mt-2">{m ? <Badge tone="ok">Plan {m.plan.name} · vence {dateLabel(m.m.endsAt)}</Badge> : <Badge tone="warn">Sin membresía activa</Badge>}</div>
            <div className="mt-6">
              <CredentialQr svg={svg} expiresAt={expiresAt.toISOString()} />
            </div>
            <p className="mt-4 text-xs text-muted">Mostralo en recepción para ingresar. El código cambia cada pocos minutos: una captura no sirve.</p>
          </div>
        </Card>
        <Card className="p-5 md:p-6">
          <SectionTitle title="Datos personales" />
          <ActionForm action={updateProfileAction} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="name">Nombre y apellido</Label>
              <input id="name" name="name" defaultValue={user.name} required className="field" autoComplete="name" />
            </div>
            <div>
              <Label htmlFor="email" hint="No se puede cambiar">
                Email
              </Label>
              <input id="email" value={user.email} disabled className="field opacity-60" />
            </div>
            <div>
              <Label htmlFor="phone">Teléfono</Label>
              <input id="phone" name="phone" defaultValue={user.phone ?? ""} className="field" autoComplete="tel" />
            </div>
            <div>
              <Label htmlFor="sex" hint="Para los cálculos">
                Sexo biológico
              </Label>
              <select id="sex" name="sex" defaultValue={user.sex ?? ""} className="field">
                <option value="">Prefiero no decir</option>
                <option value="female">Femenino</option>
                <option value="male">Masculino</option>
              </select>
            </div>
            <div>
              <Label htmlFor="birth">Fecha de nacimiento</Label>
              <input id="birth" name="birthDate" type="date" defaultValue={user.birthDate ?? ""} className="field" />
            </div>
            <div>
              <Label htmlFor="height">Altura (cm)</Label>
              <input id="height" name="heightCm" inputMode="decimal" defaultValue={user.heightCm ?? ""} className="field num" />
            </div>
            <div>
              <Label htmlFor="goal">Objetivo</Label>
              <select id="goal" name="goal" defaultValue={user.goal ?? ""} className="field">
                <option value="">Sin definir</option>
                {Object.entries(GOALS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <SubmitButton>Guardar cambios</SubmitButton>
            </div>
          </ActionForm>
        </Card>
        <Card className="p-5 md:p-6" as="section">
          <div id="privacidad" className="scroll-mt-24">
            <SectionTitle title="Privacidad y notificaciones" />
            <ActionForm action={updatePrivacyAction} className="space-y-3">
              <label className={check}>
                <input type="checkbox" name="sharePhotosWithStaff" defaultChecked={user.sharePhotosWithStaff} className="mt-0.5 size-4 accent-[var(--c-accent)]" />
                <span>
                  <span className="font-medium">Permitir que la administración vea mis fotos de progreso</span>
                  <span className="mt-0.5 block text-xs text-muted">Desactivado, solo vos podés verlas. Cada acceso del staff queda registrado.</span>
                </span>
              </label>
              <label className={check}>
                <input type="checkbox" name="email" defaultChecked={prefs.email !== false} className="mt-0.5 size-4 accent-[var(--c-accent)]" />
                <span>
                  <span className="font-medium">Avisos por email</span>
                  <span className="mt-0.5 block text-xs text-muted">Pagos, vencimientos y turnos.</span>
                </span>
              </label>
              <label className={check}>
                <input type="checkbox" name="push" defaultChecked={prefs.push === true} className="mt-0.5 size-4 accent-[var(--c-accent)]" />
                <span>
                  <span className="font-medium">Notificaciones push</span>
                  <span className="mt-0.5 block text-xs text-muted">Recordatorios en el celular.</span>
                </span>
              </label>
              <label className={check}>
                <input type="checkbox" name="trainingReminders" defaultChecked={prefs.trainingReminders !== false} className="mt-0.5 size-4 accent-[var(--c-accent)]" />
                <span>
                  <span className="font-medium">Recordatorios de entrenamiento</span>
                  <span className="mt-0.5 block text-xs text-muted">Si pasan varios días sin entrenar.</span>
                </span>
              </label>
              <SubmitButton variant="secondary">Guardar preferencias</SubmitButton>
            </ActionForm>
            <div className="mt-5 border-t border-line pt-4">
              <PushToggle vapidKey={tenant.features.notifications ? (process.env.VAPID_PUBLIC_KEY ?? null) : null} />
            </div>
          </div>
        </Card>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5 md:p-6">
          <SectionTitle title="Contraseña" />
          {user.isDemo ? (
            <p className="text-sm text-muted">En la demo no se puede cambiar la contraseña.</p>
          ) : (
            <ActionForm action={changePasswordAction} className="space-y-3" resetOnSuccess>
              <div>
                <Label htmlFor="cur">Contraseña actual</Label>
                <input id="cur" name="current" type="password" autoComplete="current-password" className="field" />
              </div>
              <div>
                <Label htmlFor="new" hint="Mínimo 8 caracteres">
                  Nueva contraseña
                </Label>
                <input id="new" name="next" type="password" autoComplete="new-password" className="field" />
              </div>
              <SubmitButton variant="secondary">Cambiar contraseña</SubmitButton>
            </ActionForm>
          )}
        </Card>
        <Card className="p-5 md:p-6">
          <SectionTitle title="Tus datos" />
          <p className="text-sm text-muted">Podés descargar todo lo que guardamos sobre vos (Ley 25.326 de Protección de Datos Personales).</p>
          <a href="/api/mis-datos" className={buttonClass("secondary", "sm", "mt-3")}>
            <Download className="size-4" /> Descargar mis datos (JSON)
          </a>
          <details className="mt-6 rounded-btn border border-danger/30 p-4">
            <summary className="cursor-pointer text-sm font-medium text-danger">Eliminar mi cuenta</summary>
            <p className="mt-3 text-xs text-muted">Se borran tus rutinas, entrenamientos, peso, medidas, evaluaciones y fotos. Los pagos se conservan anonimizados por obligaciones contables del gimnasio. No se puede deshacer.</p>
            <ActionForm action={deleteAccountAction} className="mt-3 space-y-3">
              {!user.isDemo && <input name="password" type="password" placeholder="Tu contraseña" className="field" autoComplete="current-password" />}
              <input name="confirm" placeholder="Escribí ELIMINAR" className="field" />
              <SubmitButton variant="danger" size="sm">
                Eliminar definitivamente
              </SubmitButton>
            </ActionForm>
          </details>
        </Card>
      </div>
      <form action={logoutAction} className="lg:hidden">
        <button className={buttonClass("outline", "md", "w-full")}>
          <LogOut className="size-4" /> Cerrar sesión
        </button>
      </form>
    </div>
  );
}
