import { z } from "zod";
import { notificationRecipientsSchema } from "@/lib/zod-validations/notifications";

const validationMessages = {
  es: {
    title: "El título debe tener al menos 5 caracteres",
    content: "El contenido debe tener al menos 10 caracteres",
    church: "Debe seleccionar una iglesia.",
    local_church_requires_church: "Selecciona la iglesia para enviar solo a \"mi iglesia\".",
  },
  en: {
    title: "Title must be at least 5 characters long",
    content: "Content must be at least 10 characters long",
    church: "Please select a church.",
    local_church_requires_church: "Select a church to send to \"my church\" only.",
  },
} as const;

export const buildNewsSchema = (
  locale: keyof typeof validationMessages = "es",
) => {
  const messages = validationMessages[locale] ?? validationMessages.es;

  return z.object({
    title: z.string().min(5, messages.title),
    content: z.string().min(10, messages.content),
    category: z.enum(["announcement", "event", "internal", "campaign", "testimony"]),
    status: z.enum(["draft", "published"]),
    published_at: z.string().optional().nullable(),
    church_id: z.number().min(1, messages.church).nullable().optional(),
    file_id: z.number().optional().nullable(),
    notification_recipients: notificationRecipientsSchema,
  }).refine(
    (data) => data.notification_recipients?.mode !== "local_church" || Boolean(data.church_id),
    { path: ["church_id"], message: messages.local_church_requires_church },
  );
};

export const newsSchema = buildNewsSchema();

export type NewsFormData = z.infer<typeof newsSchema>;
