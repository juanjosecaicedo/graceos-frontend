import { z } from "zod";

export const notificationRecipientsSchema = z.object({
  options: z.enum(["all", "local_church", "districts", "members", "churches", "teams", "church_leaders"]),
  district_ids: z.array(z.number()).optional(),
  member_ids: z.array(z.number()).optional(),
  church_ids: z.array(z.number()).optional(),
  team_ids: z.array(z.number()).optional(),
});

export const newsSchema = z.object({
  title: z.string().min(5, "El título debe tener al menos 5 caracteres"),
  content: z.string().min(10, "El contenido debe tener al menos 10 caracteres"),
  category: z.enum(["announcement", "event", "internal", "campaign", "testimony"]),
  status: z.enum(["draft", "published"]),
  published_at: z.string().optional().nullable(),
  church_id: z.number().min(1, "Debe seleccionar una iglesia.").nullable().optional(),
  file_id: z.number().optional().nullable(),
  notification_recipients: notificationRecipientsSchema,
});

export type NewsFormData = z.infer<typeof newsSchema>;
