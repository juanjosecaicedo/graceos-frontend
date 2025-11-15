import zod from "zod"
import {baseQuerySchema} from "@/lib/zod-validations";

export const taxResponsibilitySchema = zod.object({
  name: zod.string().min(1, "Nombre es requerido").max(255, "Nombre demasiado largo"),
})

export type TaxResponsibilityFormData = zod.infer<typeof taxResponsibilitySchema>

export const taxResponsibilityQuerySchema = baseQuerySchema.extend({
  name: zod.string().optional()
})