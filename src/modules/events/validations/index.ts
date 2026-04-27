import { baseQuerySchema } from "@/lib/zod-validations"
import { z } from "zod"
import { notificationRecipientsSchema } from "@/lib/zod-validations/notifications"


export const getEventSchema = (t: (key: string) => string) => z.object({
  title: z.string().min(3, { message: t("events.validation.title_min") }),
  description: z.string().min(10, { message: t("events.validation.desc_min") }),
  category: z.enum(["culto", "reunión", "retiro", "conferencia", "evento_especial", "taller", "otro"], {
    message: t("events.validation.category_required"),
  }),
  start: z.string().refine((d) => !Number.isNaN(Date.parse(d)), { message: t("events.validation.date_invalid") }),
  end: z.string().refine((d) => !Number.isNaN(Date.parse(d)), { message: t("events.validation.date_invalid") }),
  location: z.string().min(2, { message: t("events.validation.location_required") }),
  churchId: z.number({
    error: t("events.validation.church_required"),
  }).min(1, { message: t("events.validation.church_required") }),
  expectedAttendees: z.number().optional(),
  fileId: z.number().optional(),
  notificationRecipients: notificationRecipientsSchema,
})

export const eventSchema = getEventSchema((k) => k) // For backward compatibility if needed directly

export const eventQuerySchema = baseQuerySchema.extend({
  orderBy: z.enum(["title", "date"]).optional(),
  title: z.string().optional(),
  date: z.string().optional(),
  churchId: z.string().optional(),
})

export type EventFormData = z.infer<typeof eventSchema>
export type EventQuery = z.infer<typeof eventQuerySchema>