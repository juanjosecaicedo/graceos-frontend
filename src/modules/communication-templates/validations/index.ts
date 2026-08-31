import { z } from 'zod'

export const communicationTemplatesSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  church_id: z.number().optional(),
  type: z.enum(['email', 'whatsapp']),
  subject: z.string().optional(),
  content: z.string().min(1, 'El cuerpo es requerido'),
  entity_type: z.string().min(1, 'El tipo de entidad es requerido'),
  locale: z.string().min(1, 'El idioma es requerido'),
  key: z.string().min(1, 'La llave es requerida'),
})

export type CommunicationTemplateFormData = z.infer<typeof communicationTemplatesSchema>

export const LoadDefaultTemplatesSchema = z.object({
  church_id: z.number().min(1, 'La iglesia es requerida'),
  locale: z.string().min(1, 'El idioma es requerido'),
})

export type LoadDefaultTemplatesFormData = z.infer<typeof LoadDefaultTemplatesSchema>
