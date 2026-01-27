import { baseQuerySchema } from "@/lib/zod-validations/base";
import { notificationRecipientsSchema } from "@/lib/zod-validations/notifications";
import { z } from "zod";

export const newsSchema = z.object({
  title: z.string().min(5, "El título debe tener al menos 5 caracteres"),
  content: z.string().min(20, "El contenido debe tener al menos 20 caracteres"),
  category: z.enum(["anuncio", "evento", "interno", "campaña", "testimonio"]),
  date: z.date().refine((date) => !isNaN(date.getTime()), "Fecha inválida"),
  visibility: z.enum(["publico", "privado", "solo_lideres"]),
  notificationRecipients: notificationRecipientsSchema.optional(),
  churchId: z.number({
    error: () => ({ message: "Debe seleccionar una iglesia." })
  }).min(1, "Debe seleccionar una iglesia."),
  fileId: z.number().optional().nullable(),
});

export const newsQuerySchema = baseQuerySchema.extend({
  category: z.string().optional(),
  churchId: z.string().optional(),
});

export type NewsFormData = z.infer<typeof newsSchema>;
export type NewsQuery = z.infer<typeof newsQuerySchema>;
