/**
 * Política de privacidad base. Es un punto de partida genérico: revisala con un
 * profesional y adaptala a la normativa de tu país antes de publicar.
 */
import { config } from "@/lib/site";
import type { Locale } from "@/lib/types";

export function privacyContent(locale: Locale): { title: string; intro: string; sections: { h: string; p: string[] }[] } {
  const name = `${config.brand.name}${config.brand.descriptor ? ` ${config.brand.descriptor}` : ""}`;
  const { controller } = config.privacy;
  const email = config.contact.email;
  if (locale === "en") {
    return {
      title: "Privacy policy",
      intro: `This policy explains how ${name} handles the personal data you share through this website.`,
      sections: [
        { h: "Who is responsible", p: [`The data controller is ${controller}. Contact: ${email}.`] },
        {
          h: "What data we collect",
          p: [
            "When you request a booking we receive your name, email, phone number, date, time, number of guests and any notes you write. If you add dishes from “Your selection”, we receive that list too.",
            "The dish selection is stored only in your browser (localStorage) until you send it or clear it.",
          ],
        },
        {
          h: "What we use it for",
          p: ["Only to manage your booking request and contact you about it. We do not sell or share your data for advertising."],
        },
        {
          h: "Third-party services",
          p: [
            "Depending on how you contact us, your request travels through WhatsApp, your email provider or the form service we use. Each one applies its own privacy policy.",
            "The map is loaded from Google Maps only when you tap “Load interactive map”.",
          ],
        },
        { h: "How long we keep it", p: ["We keep booking data for as long as needed to manage it and meet our legal obligations."] },
        { h: "Your rights", p: [`You can request access, correction or deletion of your data by writing to ${email}.`] },
      ],
    };
  }
  return {
    title: "Política de privacidad",
    intro: `Esta política explica cómo ${name} trata los datos personales que compartís a través de este sitio.`,
    sections: [
      { h: "Responsable", p: [`El responsable de los datos es ${controller}. Contacto: ${email}.`] },
      {
        h: "Qué datos recibimos",
        p: [
          "Cuando pedís una reserva recibimos tu nombre, email, teléfono, fecha, horario, cantidad de personas y los comentarios que escribas. Si sumás platos de “Tu selección”, también recibimos esa lista.",
          "La selección de platos se guarda solo en tu navegador (localStorage) hasta que la envíes o la vacíes.",
        ],
      },
      { h: "Para qué los usamos", p: ["Solo para gestionar tu solicitud de reserva y contactarte por ella. No vendemos ni cedemos tus datos con fines publicitarios."] },
      {
        h: "Servicios de terceros",
        p: [
          "Según cómo nos contactes, tu solicitud viaja por WhatsApp, tu proveedor de correo o el servicio de formularios que usamos. Cada uno aplica su propia política de privacidad.",
          "El mapa se carga desde Google Maps solo cuando tocás “Ver mapa interactivo”.",
        ],
      },
      { h: "Cuánto tiempo los guardamos", p: ["Conservamos los datos de la reserva el tiempo necesario para gestionarla y cumplir obligaciones legales."] },
      {
        h: "Tus derechos",
        p: [
          `Podés pedir acceso, rectificación o supresión de tus datos escribiendo a ${email}.`,
          "En Argentina, la Agencia de Acceso a la Información Pública, órgano de control de la Ley 25.326, atiende las denuncias y reclamos de quienes resulten afectados en sus derechos por incumplimiento de las normas vigentes en materia de protección de datos personales.",
        ],
      },
    ],
  };
}
