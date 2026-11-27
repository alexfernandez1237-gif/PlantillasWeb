/**
 * Registro de demos: relaciona el slug de cada producto con su demo y su tema visual.
 * Para sumar una demo: creá templates/<slug>.tsx exportando `theme` y `Page`, y registrala acá.
 * Las plantillas de código (ej. Web para Restaurantes) tienen su demo real compilada en
 * public/demos/<slug>/ y se enlazan con `demoUrl` en data/products.ts.
 */
import type { ComponentType } from "react";
import type { DemoTheme } from "./kit";
import * as cursos from "./templates/landing-para-cursos";
import * as lanzamientos from "./templates/landing-para-lanzamientos";
import * as portfolioGratis from "./templates/portfolio-gratis";
import * as portfolioProfesional from "./templates/portfolio-profesional";
import * as cosmetica from "./templates/tienda-de-cosmetica";
import * as ropa from "./templates/tienda-de-ropa";
import * as agencias from "./templates/web-para-agencias";
import * as barberias from "./templates/web-para-barberias";
import * as estudiosJuridicos from "./templates/web-para-estudios-juridicos";
import * as fotografos from "./templates/web-para-fotografos";
import * as gimnasios from "./templates/web-para-gimnasios";
import * as inmobiliarias from "./templates/web-para-inmobiliarias";

export interface DemoEntry {
  theme: DemoTheme;
  Page: ComponentType;
}

export const demos: Record<string, DemoEntry> = {
  "web-para-agencias": agencias,
  "web-para-inmobiliarias": inmobiliarias,
  "portfolio-profesional": portfolioProfesional,
  "portfolio-gratis": portfolioGratis,
  "web-para-fotografos": fotografos,
  "web-para-barberias": barberias,
  "web-para-gimnasios": gimnasios,
  "landing-para-cursos": cursos,
  "landing-para-lanzamientos": lanzamientos,
  "web-para-estudios-juridicos": estudiosJuridicos,
  "tienda-de-ropa": ropa,
  "tienda-de-cosmetica": cosmetica,
};

export function hasDemo(slug: string): boolean {
  return slug in demos;
}
