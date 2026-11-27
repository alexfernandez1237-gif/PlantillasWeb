export const contactTopics = ["Consulta antes de comprar", "Soporte", "Licencias", "Reembolsos", "Alianzas y colaboraciones", "Avisarme cuando salga"] as const;
export type ContactTopic = (typeof contactTopics)[number];
