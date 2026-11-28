import Image from "next/image";
import { getTenant, demoEnabled } from "@/server/tenant";
import { Logo } from "@/components/brand/logo";
import { DemoBanner } from "@/components/demo-banner";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const tenant = await getTenant();
  const brand = tenant.settings.brand;
  return (
    <div className="flex min-h-dvh flex-col">
      {demoEnabled(tenant) && <DemoBanner compact />}
      <div className="grid flex-1 lg:grid-cols-[1.05fr_1fr]">
        <div className="relative hidden overflow-hidden lg:block">
          <Image src="/images/auth.webp" alt="" fill preload sizes="50vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/40 to-bg/10" />
          <div className="absolute inset-x-0 bottom-0 p-12">
            <p className="eyebrow text-accent">{brand.tagline}</p>
            <p className="display mt-4 max-w-lg text-5xl">{tenant.settings.content.hero.title}</p>
          </div>
        </div>
        <main className="flex flex-col px-5 py-8 sm:px-10">
          <Logo brand={brand} />
          <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">{children}</div>
        </main>
      </div>
    </div>
  );
}
