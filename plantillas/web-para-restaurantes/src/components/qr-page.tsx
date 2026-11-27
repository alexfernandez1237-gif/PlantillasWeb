import QRCode from "qrcode";
import { absoluteUrl, config, localePath, locales } from "@/lib/site";
import { ui } from "@/i18n/ui";
import type { Locale } from "@/lib/types";
import { Logo } from "./logo";
import { PrintButton } from "./print-button";

/** Hoja A4 imprimible con tarjetas QR que abren la carta digital. */
export async function QrPage({ locale }: { locale: Locale }) {
  const t = ui[locale];
  const url = absoluteUrl(localePath(locale, "/menu/"));
  const svg = await QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#141414", light: "#0000" } });
  const scanLines = locales.map((l) => ui[l].qrScan);
  return (
    <div className="min-h-screen bg-[#e9e5dd] px-5 py-12 text-ink print:bg-white print:p-0">
      <div className="print-hidden mx-auto mb-10 max-w-[210mm]">
        <h1 className="display text-4xl">{t.qrTitle}</h1>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink/70">
          {t.qrIntro} <code className="bg-ink/5 px-1.5 py-0.5 text-[13px]">{url}</code>
        </p>
        <div className="mt-6">
          <PrintButton label={t.qrPrint} />
        </div>
      </div>
      <div className="mx-auto grid max-w-[210mm] grid-cols-2 gap-[6mm] bg-white p-[8mm] shadow-xl print:max-w-none print:p-0 print:shadow-none">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex aspect-[85/90] flex-col items-center justify-between border border-dashed border-ink/25 bg-ink px-[6mm] py-[7mm] text-paper print:break-inside-avoid" style={{ printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}>
            <Logo name={config.brand.name} descriptor={config.brand.descriptor} />
            <div className="w-[52%] bg-paper p-[3mm]" dangerouslySetInnerHTML={{ __html: svg }} />
            <div className="text-center">
              {scanLines.map((s, k) => (
                <p key={s} className={k === 0 ? "display text-[15px]" : "mt-0.5 text-[10px] tracking-[0.18em] text-paper/60 uppercase"}>
                  {s}
                </p>
              ))}
              <p className="mt-3 text-[10px] tracking-[0.3em] text-accent uppercase">
                {t.qrTable} · ____
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
