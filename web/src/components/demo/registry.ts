/**
 * Live demo registry: maps a product slug to its demo page and theme.
 * To add a demo, create templates/<slug>.tsx exporting `theme` and `Page`, then register it here.
 */
import type { ComponentType } from "react";
import type { DemoTheme } from "./kit";
import * as aperture from "./templates/aperture";
import * as cohort from "./templates/cohort";
import * as counsel from "./templates/counsel";
import * as domus from "./templates/domus";
import * as drop from "./templates/drop";
import * as fade from "./templates/fade";
import * as folioLite from "./templates/folio-lite";
import * as folioPro from "./templates/folio-pro";
import * as norte from "./templates/norte";
import * as orbit from "./templates/orbit";
import * as rep from "./templates/rep";
import * as ritual from "./templates/ritual";
import * as sobremesa from "./templates/sobremesa";

export interface DemoEntry {
  theme: DemoTheme;
  Page: ComponentType;
}

export const demos: Record<string, DemoEntry> = {
  norte,
  sobremesa,
  domus,
  "folio-pro": folioPro,
  "folio-lite": folioLite,
  aperture,
  fade,
  rep,
  cohort,
  orbit,
  counsel,
  drop,
  ritual,
};

export function hasDemo(slug: string): boolean {
  return slug in demos;
}
