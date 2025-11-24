import { z } from "zod"
import { baseQuerySchema } from "@/lib/zod-validations/base"

export const serviceSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  time: z.string().min(1, "La hora es requerida"),
  description: z.string().optional(),
  churchId: z.number().min(1, "La iglesia es requerida"),
  expectedAttendees: z.number().optional(),
  day: z.number().min(1, "El día es requerido"),
})

export const serviceQuerySchema = baseQuerySchema.extend({
  orderBy: z.enum(["name", "day"]).optional(),
  name: z.string().optional(),
  day: z.string().optional(),
  churchId: z.string().optional(),
})

export type ServiceFormData = z.infer<typeof serviceSchema>