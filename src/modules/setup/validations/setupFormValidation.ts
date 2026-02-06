import { z } from "zod"

export const setupFormSchema = z.object({
  church: z.object({
    name: z.string().min(1, "El nombre es obligatorio"),
    address: z.string().min(1, "La dirección es obligatoria"),
    city: z.string().min(1, "La ciudad es obligatoria"),
    state: z.string().optional(),
    type: z.string().min(1, "El tipo es obligatorio"),
    phone: z.string().optional(),
    email: z.email("Email inválido").optional().or(z.literal("")),
    foundationDate: z.string().min(1, "La fecha de fundación es obligatoria"),
  }),
  admin: z.object({
    firstName: z.string().min(1, "El nombre es obligatorio"),
    lastName: z.string().min(1, "El apellido es obligatorio"),
    email: z.email("Email inválido"),
    phone: z.string().min(1, "El teléfono es obligatorio"),
    password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  }),
  churchDetails: z.object({
    app_name: z.string().min(1, "El nombre de la aplicación es obligatorio"),
    app_email: z.email("Email inválido").optional().or(z.literal("")),
    app_address: z.string().optional(),
    app_phone: z.string().optional(),
    app_website: z.url("URL inválida").optional().or(z.literal("")),
    system_timezone: z.string().min(1, "La zona horaria es obligatoria"),
    system_language: z.string().min(1, "El idioma es obligatorio"),
    app_logo: z.string().optional(),
    app_banner: z.string().optional(),
  }),
  paymentMethods: z.array(z.string()).min(1, "Seleccione al menos un método de pago"),
})

export type SetupFormValues = z.infer<typeof setupFormSchema>
