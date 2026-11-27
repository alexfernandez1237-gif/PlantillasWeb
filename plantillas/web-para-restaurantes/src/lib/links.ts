import { config } from "./site";

export function whatsappHref(message: string): string {
  const number = config.contact.whatsapp.replace(/\D/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function mailtoHref(subject: string, body: string): string {
  return `mailto:${config.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function telHref(): string {
  return `tel:${config.contact.phone.e164.replace(/[^\d+]/g, "")}`;
}

export function directionsHref(): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(config.contact.mapQuery)}`;
}

export function mapEmbedSrc(): string {
  if (config.contact.mapEmbedUrl) return config.contact.mapEmbedUrl;
  return `https://www.google.com/maps?q=${encodeURIComponent(config.contact.mapQuery)}&z=15&output=embed`;
}

export function fullAddress(): string {
  const a = config.contact.address;
  return `${a.street}, ${a.locality}, ${a.city}`;
}
