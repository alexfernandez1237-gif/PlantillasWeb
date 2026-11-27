import type { CSSProperties, ReactNode } from "react";
import { bodyFont, displayFont } from "@/app/fonts";
import "@/app/globals.css";
import { asset, config, htmlLang, storeUrl } from "@/lib/site";
import { ui } from "@/i18n/ui";
import type { Locale } from "@/lib/types";
import { DemoProvider } from "./demo";
import { RevealObserver } from "./reveal-observer";
import { StoreBadge } from "./store-badge";

/** <html> y <body> comunes a todas las páginas, con el tema de restaurant.config.ts. */
export function RootShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const { colors, fonts, radius } = config.theme;
  const t = ui[locale];
  const style = {
    "--c-ink": colors.ink,
    "--c-paper": colors.paper,
    "--c-graphite": colors.graphite,
    "--c-accent": colors.accent,
    "--f-display": fonts.display,
    "--f-body": fonts.body,
    "--r-ui": radius,
  } as CSSProperties;
  return (
    <html lang={htmlLang(locale)} style={style} className={`${displayFont.variable} ${bodyFont.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <link rel="icon" href={asset("/icon.png")} type="image/png" sizes="64x64" />
        <link rel="apple-touch-icon" href={asset("/apple-touch-icon.png")} />
      </head>
      <body>
        <a href="#main" className="sr-only z-[100] bg-accent px-4 py-3 text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
          {t.skipToContent}
        </a>
        <DemoProvider
          demo={config.demo}
          strings={{
            title: t.demoDialogTitle,
            whatsapp: t.demoDialogWhatsapp,
            email: t.demoDialogEmail,
            phone: t.demoDialogPhone,
            link: t.demoDialogLink,
            copy: t.demoDialogCopy,
            copied: t.demoDialogCopied,
            close: t.demoDialogClose,
            dismiss: t.selectionClose,
          }}
        >
          {children}
        </DemoProvider>
        <RevealObserver />
        {storeUrl && (
          <StoreBadge
            href={storeUrl}
            label={locale === "es" ? "Plantilla: Web para Restaurantes" : "Template: Restaurant Website"}
            cta={locale === "es" ? "Ver plantilla" : "Get template"}
            closeLabel={t.selectionClose}
          />
        )}
      </body>
    </html>
  );
}
