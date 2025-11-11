import {z} from 'zod'
import {baseQuerySchema} from "@/lib/zod-validations/base";

export const communicationTemplatesSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  churchId: z.number().optional(),
  type: z.enum(['email', 'whatsapp']),
  subject: z.string().optional(),
  content: z.string().min(1, 'El cuerpo es requerido'),
  entityType: z.string().min(1, 'El tipo de entidad es requerido'),
  locale: z.string().min(1, 'El idioma es requerido'),
})

export type CommunicationTemplateFormData = z.infer<typeof communicationTemplatesSchema>

export const communicationTemplatesSchemaQuerySchema = baseQuerySchema.extend({
  churchId: z.string().optional(),
})

export const LoadDefaultTemplatesSchema = z.object({
  churchId: z.number().min(1, 'La iglesia es requerida'),
})

export type LoadDefaultTemplatesFormData = z.infer<typeof LoadDefaultTemplatesSchema>