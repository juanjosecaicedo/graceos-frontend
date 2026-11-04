import { z } from "zod"
import { baseQuerySchema } from "@/lib/zod-validations/base"

const validationMessages = {
  es: {
    name: "El nombre debe tener al menos 2 caracteres",
    start_time: "La hora de inicio es requerida",
    end_time: "La hora de fin es requerida",
    church: "La iglesia es requerida",
    day: "El día es requerido",
  },
  en: {
    name: "Name must be at least 2 characters long",
    start_time: "Start time is required",
    end_time: "End time is required",
    church: "Church is required",
    day: "Day is required",
  },
} as const

export const buildServiceSchema = (locale: keyof typeof validationMessages = "es") => {
  const messages = validationMessages[locale] ?? validationMessages.es

  return z.object({
    name: z.string().min(2, messages.name),
    start_time: z.string().min(1, messages.start_time),
    end_time: z.string().min(1, messages.end_time),
    description: z.string().optional(),
    church_id: z.number().min(1, messages.church),
    expected_attendees: z.number().optional(),
    day: z.number().min(1, messages.day),
  })
}

export const serviceSchema = buildServiceSchema()

export const serviceQuerySchema = baseQuerySchema.extend({
  orderBy: z.enum(["name", "day"]).optional(),
  name: z.string().optional(),
  day: z.string().optional(),
  church_id: z.string().optional(),
})

export type ServiceFormData = z.infer<typeof serviceSchema>
