import { baseQuerySchema } from "@/lib/zod-validations"
import { z } from "zod"
import { notificationRecipientsSchema } from "@/lib/zod-validations/notifications"

const isValidHttpUrl = (val: string) => {
  try {
    const parsed = new URL(val)
    return parsed.protocol === "http:" || parsed.protocol === "https:"
  } catch {
    return false
  }
}

const isValidCoord = (val: string | null | undefined, min: number, max: number) => {
  if (!val || !val.trim()) return true
  const num = Number(val.trim())
  return !Number.isNaN(num) && num >= min && num <= max
}

export const getEventSchema = (t: (key: string) => string) => z.object({
  title: z.string().min(3, { message: t("events.validation.title_min") }),
  description: z.string().min(10, { message: t("events.validation.desc_min") }),
  category: z.enum(["culto", "reunión", "retiro", "conferencia", "evento_especial", "taller", "otro"], {
    message: t("events.validation.category_required"),
  }),
  status: z.enum(["active", "inactive", "draft", "completed", "cancelled"]).optional(),
  start_date: z.string().refine((d) => !Number.isNaN(Date.parse(d)), { message: t("events.validation.date_invalid") }),
  end_date: z.string().refine((d) => !Number.isNaN(Date.parse(d)), { message: t("events.validation.date_invalid") }),
  location: z.string().min(2, { message: t("events.validation.location_required") }),
  latitude: z.string().refine((v) => isValidCoord(v, -90, 90), { message: "Latitud inválida (-90 a 90)" }).nullable().optional(),
  longitude: z.string().refine((v) => isValidCoord(v, -180, 180), { message: "Longitud inválida (-180 a 180)" }).nullable().optional(),
  church_id: z.number({ error: t("events.validation.church_required") }).min(1, { message: t("events.validation.church_required") }),
  expected_attendees: z.number().nullable().optional(),
  file_id: z.number().nullable().optional(),
  notification_recipients: notificationRecipientsSchema,
  target_audience: z.enum(["general", "youth", "kids", "men", "women", "couples", "seniors"]),
  location_type: z.enum(["in_person", "online", "hybrid"]),
  meeting_link: z.string().trim().refine((v) => !v || isValidHttpUrl(v), {
    message: t("events.validation.meeting_link_url"),
  }).nullable().optional(),
  requires_registration: z.boolean(),
  registration_start_date: z.string().nullable().optional(),
  registration_end_date: z.string().nullable().optional(),
  max_capacity: z.number().min(1).nullable().optional(),
  allow_guest_registration: z.boolean(),
  is_public: z.boolean(),
  is_paid: z.boolean(),
  price: z.number().min(0),
  currency: z.string(),
})

export const eventSchema = getEventSchema((k) => k)

export const getRegistrationPaymentSchema = (t: (key: string) => string, maxBalance: number) =>
  z.object({
    amount: z.coerce
      .number()
      .positive({ message: t("events.payment_modal.amount_positive") })
      .refine((val) => maxBalance <= 0 || val <= maxBalance, {
        message: t("events.payment_modal.exceeds_balance"),
      }),
    notes: z.string().max(500).optional(),
  })

export const getCreateRegistrationSchema = (t: (key: string) => string) =>
  z.object({
    event_id: z.coerce.number().min(1, { message: t("events.registrations.form.event_required") }),
    registrant_type: z.enum(["member", "guest"]),
    member_id: z.number().int().positive().optional(),
    guest_name: z.string().trim().max(255).optional(),
    guest_email: z.string().trim().refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), {
      message: t("events.registrations.form.invalid_email"),
    }).optional(),
    guest_phone: z.string().trim().max(50).optional(),
    guest_document_id: z.string().trim().max(50).optional(),
    notes: z.string().max(1000).optional(),
  }).superRefine((val, ctx) => {
    if (val.registrant_type === "member" && !val.member_id) {
      ctx.addIssue({ code: "custom", path: ["member_id"], message: t("events.registrations.form.member_required") })
    }
    if (val.registrant_type === "guest" && !val.guest_name?.trim()) {
      ctx.addIssue({ code: "custom", path: ["guest_name"], message: t("events.registrations.form.guest_name_required") })
    }
  })

export const eventQuerySchema = baseQuerySchema.extend({
  orderBy: z.enum(["title", "date"]).optional(),
  title: z.string().optional(),
  date: z.string().optional(),
  church_id: z.string().optional(),
})

export type EventFormData = z.infer<typeof eventSchema>
export type EventQuery = z.infer<typeof eventQuerySchema>
export type RegistrationPaymentFormData = z.infer<ReturnType<typeof getRegistrationPaymentSchema>>
export type CreateRegistrationFormData = z.infer<ReturnType<typeof getCreateRegistrationSchema>>
