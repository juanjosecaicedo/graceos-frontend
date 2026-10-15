import { z } from "zod"
import { baseQuerySchema } from "@/lib/zod-validations/base"

export const serviceSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  start_time: z.string().min(1, "La hora de inicio es requerida"),
  end_time: z.string().min(1, "La hora de fin es requerida"),
  description: z.string().optional(),
  church_id: z.number().min(1, "La iglesia es requerida"),
  expected_attendees: z.number().optional(),
  day: z.number().min(1, "El día es requerido"),
})

export const serviceQuerySchema = baseQuerySchema.extend({
  orderBy: z.enum(["name", "day"]).optional(),
  name: z.string().optional(),
  day: z.string().optional(),
  church_id: z.string().optional(),
})

export type ServiceFormData = z.infer<typeof serviceSchema>
