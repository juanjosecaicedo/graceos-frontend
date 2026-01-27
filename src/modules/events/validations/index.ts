import { baseQuerySchema } from "@/lib/zod-validations"
import { z } from "zod"
import { notificationRecipientsSchema } from "@/lib/zod-validations/notifications"


export const eventSchema = z.object({
  title: z.string().min(3, { message: "El título debe tener al menos 3 caracteres." }),
  description: z.string().min(10, { message: "La descripción debe tener al menos 10 caracteres." }),
  category: z.enum(["culto", "reunión", "retiro", "conferencia", "evento_especial", "taller", "otro"], {
    message: "Selecciona una categoría.",
  }),
  start: z.string().refine((d) => !Number.isNaN(Date.parse(d)), { message: "Fecha inválida." }),
  end: z.string().refine((d) => !Number.isNaN(Date.parse(d)), { message: "Fecha inválida." }),
  location: z.string().min(2, { message: "La ubicación es requerida." }),
  churchId: z.number({
    error: "Debe seleccionar una iglesia.",
  }).min(1, { message: "Debe seleccionar una iglesia." }),
  expectedAttendees: z.number().optional(),
  fileId: z.number().optional(),
  notificationRecipients: notificationRecipientsSchema,
})

export const eventQuerySchema = baseQuerySchema.extend({
  orderBy: z.enum(["title", "date"]).optional(),
  title: z.string().optional(),
  date: z.string().optional(),
  churchId: z.string().optional(),
})

export type EventFormData = z.infer<typeof eventSchema>
export type EventQuery = z.infer<typeof eventQuerySchema>