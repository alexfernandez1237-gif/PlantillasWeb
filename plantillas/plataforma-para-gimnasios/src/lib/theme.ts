import type { CSSProperties } from "react";
import type { TenantSettings } from "./tenant-types";

/** Variables CSS del tema a partir de la configuración del gimnasio (editable desde el panel). */
export function themeStyle(settings: TenantSettings): CSSProperties {
  const t = settings.theme;
  const display =
    t.font === "condensada"
      ? { family: "var(--font-archivo)", stretch: "72%", weight: "800", transform: "uppercase", tracking: "0" }
      : t.font === "geometrica"
        ? { family: "var(--font-geist-sans)", stretch: "100%", weight: "700", transform: "none", tracking: "-0.04em" }
        : { family: "var(--font-archivo)", stretch: "125%", weight: "800", transform: "none", tracking: "-0.03em" };
  const radius = t.radius === "sharp" ? ["4px", "4px"] : t.radius === "round" ? ["26px", "999px"] : ["18px", "12px"];
  return {
    "--c-bg": t.bg,
    "--c-surface": t.surface,
    "--c-text": t.text,
    "--c-accent": t.accent,
    "--c-accent-fg": t.accentText,
    "--f-display": display.family,
    "--f-display-stretch": display.stretch,
    "--f-display-weight": display.weight,
    "--f-display-transform": display.transform,
    "--f-display-tracking": display.tracking,
    "--r-card": radius[0],
    "--r-btn": radius[1],
  } as CSSProperties;
}
