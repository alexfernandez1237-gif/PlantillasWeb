export const contactTopics = ["Pre-sale question", "Support", "Licensing", "Refund request", "Partnerships", "Release notification"] as const;
export type ContactTopic = (typeof contactTopics)[number];
