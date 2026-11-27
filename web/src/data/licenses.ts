export type LicenseId = "standard" | "studio" | "store";

export interface LicenseInfo {
  id: LicenseId;
  name: string;
  short: string;
  description: string;
  points: string[];
}

export const licenses: Record<LicenseId, LicenseInfo> = {
  standard: {
    id: "standard",
    name: "Estándar",
    short: "1 sitio web",
    description: "Para un sitio web: el tuyo o el de un cliente.",
    points: ["Un sitio web (propio o de un cliente)", "Uso comercial y cambios ilimitados", "Actualizaciones gratis de por vida"],
  },
  studio: {
    id: "studio",
    name: "Estudio",
    short: "Clientes ilimitados",
    description: "Para hacer sitios ilimitados para tus clientes. Un estudio de hasta 5 personas.",
    points: ["Sitios ilimitados para tus clientes", "Hasta 5 personas del equipo", "Kit de entrega para cada cliente"],
  },
  store: {
    id: "store",
    name: "Tienda",
    short: "1 tienda online",
    description: "Para instalar el tema en una tienda. Incluye 12 meses de actualizaciones y soporte.",
    points: ["Una tienda online", "12 meses de actualizaciones", "Soporte por email"],
  },
};
