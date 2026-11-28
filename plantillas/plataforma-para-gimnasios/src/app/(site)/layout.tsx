import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { Logo } from "@/components/brand/logo";
import { DemoBanner } from "@/components/demo-banner";
import { demoEnabled, getTenant } from "@/server/tenant";
import { getSession, isStaff } from "@/server/auth";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const tenant = await getTenant();
  const session = await getSession();
  const account = session ? { href: isStaff(session.user.role) ? "/admin" : "/app", label: "Mi cuenta" } : { href: "/ingresar", label: "Ingresar" };
  return (
    <>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-btn focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-fg">
        Ir al contenido
      </a>
      {demoEnabled(tenant) && <DemoBanner />}
      <SiteHeader logo={<Logo brand={tenant.settings.brand} />} account={account} cta={tenant.settings.content.hero.ctaPrimary} />
      <main id="contenido">{children}</main>
      <SiteFooter settings={tenant.settings} />
    </>
  );
}
