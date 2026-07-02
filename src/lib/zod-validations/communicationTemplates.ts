import { z } from 'zod'
import { baseQuerySchema } from "@/lib/zod-validations/base"

export const communicationTemplatesSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  church_id: z.number().optional(),
  type: z.enum(['email', 'whatsapp']),
  subject: z.string().optional(),
  content: z.string().min(1, 'El cuerpo es requerido'),
  entity_type: z.string().min(1, 'El tipo de entidad es requerido'),
  locale: z.string().min(1, 'El idioma es requerido'),
})

export type CommunicationTemplateFormData = z.infer<typeof communicationTemplatesSchema>

export const communicationTemplatesSchemaQuerySchema = baseQuerySchema.extend({
  church_id: z.string().optional(),
})

export const LoadDefaultTemplatesSchema = z.object({
  church_id: z.number().min(1, 'La iglesia es requerida'),
  locale: z.string().min(1, 'El idioma es requerido'),
})

export type LoadDefaultTemplatesFormData = z.infer<typeof LoadDefaultTemplatesSchema>
