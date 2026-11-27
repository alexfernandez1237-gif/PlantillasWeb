import { site } from "@/data/site";

/** Datos del vendedor con marcador visible cuando todavía no se completaron. */
export const seller = {
  name: site.legal.ownerName || "[Nombre y apellido o razón social — a completar]",
  cuit: site.legal.cuit || "[CUIT — a completar]",
  address: site.legal.address || "[Domicilio — a completar]",
  taxStatus: site.legal.taxStatus,
};
