import { baseQuerySchema } from "@/lib/zod-validations"
import { z } from "zod"
import { notificationRecipientsSchema } from "@/lib/zod-validations/notifications"


export const getEventSchema = (t: (key: string) => string) => z.object({
  title: z.string().min(3, { message: t("events.validation.title_min") }),
  description: z.string().min(10, { message: t("events.validation.desc_min") }),
  category: z.enum(["culto", "reunión", "retiro", "conferencia", "evento_especial", "taller", "otro"], {
    message: t("events.validation.category_required"),
  }),
  start_date: z.string().refine((d) => !Number.isNaN(Date.parse(d)), { message: t("events.validation.date_invalid") }),
  end_date: z.string().refine((d) => !Number.isNaN(Date.parse(d)), { message: t("events.validation.date_invalid") }),
  location: z.string().min(2, { message: t("events.validation.location_required") }),
  church_id: z.number({
    error: t("events.validation.church_required"),
  }).min(1, { message: t("events.validation.church_required") }),
  expected_attendees: z.number().optional(),
  file_id: z.number().nullable().optional(),
  notification_recipients: notificationRecipientsSchema,
})

export const eventSchema = getEventSchema((k) => k)

export const eventQuerySchema = baseQuerySchema.extend({
  orderBy: z.enum(["title", "date"]).optional(),
  title: z.string().optional(),
  date: z.string().optional(),
  church_id: z.string().optional(),
})

export type EventFormData = z.infer<typeof eventSchema>
export type EventQuery = z.infer<typeof eventQuerySchema>
