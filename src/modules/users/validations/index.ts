import { z } from "zod"

const validationMessages = {
  es: {
    color: "Debe ser un color hexadecimal válido",
    name: "El nombre debe tener al menos 2 caracteres",
    email: "Email inválido",
    roles: "Debe seleccionar al menos un rol",
    password: "La contraseña debe tener al menos 6 caracteres",
    password_confirmation: "La confirmación es requerida",
    password_mismatch: "Las contraseñas no coinciden",
  },
  en: {
    color: "Color must be a valid hexadecimal value",
    name: "Name must be at least 2 characters long",
    email: "Invalid email",
    roles: "You must select at least one role",
    password: "Password must be at least 6 characters long",
    password_confirmation: "Confirmation is required",
    password_mismatch: "Passwords do not match",
  },
} as const

export const COLOR_VALIDATION = (locale: keyof typeof validationMessages = "es") =>
  z.string().regex(/^#[0-9A-F]{6}$/i, validationMessages[locale].color ?? validationMessages.es.color)

export const buildUserSchema = (locale: keyof typeof validationMessages = "es") => {
  const messages = validationMessages[locale] ?? validationMessages.es

  return z.object({
    name: z.string().min(2, messages.name),
    email: z.string().email(messages.email),
    phone: z.string().optional(),
    avatar: z.string().optional(),
    color: COLOR_VALIDATION(locale).optional(),
    roles: z.array(z.string()).min(1, messages.roles),
    password: z.string().min(6, messages.password).optional(),
    password_confirmation: z.string().optional(),
    request_new_password: z.boolean().optional(),
    is_system: z.boolean().optional(),
    notes: z.string().optional(),
  })
}

export const userSchema = buildUserSchema()

export const userCreateSchema = buildUserSchema()
  .extend({
    password: z.string().min(6, validationMessages.es.password),
    password_confirmation: z.string().min(6, validationMessages.es.password_confirmation),
  })
  .refine((d) => d.password === d.password_confirmation, {
    message: validationMessages.es.password_mismatch,
    path: ["password_confirmation"],
  })

export const buildUserCreateSchema = (locale: keyof typeof validationMessages = "es") => {
  const messages = validationMessages[locale] ?? validationMessages.es

  return buildUserSchema(locale)
    .extend({
      password: z.string().min(6, messages.password),
      password_confirmation: z.string().min(6, messages.password_confirmation),
    })
    .refine((d) => d.password === d.password_confirmation, {
      message: messages.password_mismatch,
      path: ["password_confirmation"],
    })
}

export const buildUserPasswordSchema = (locale: keyof typeof validationMessages = "es") => {
  const messages = validationMessages[locale] ?? validationMessages.es

  return z.object({
    password: z.string().min(6, messages.password),
    confirmPassword: z.string(),
  }).refine((data) => data.password === data.confirmPassword, {
    message: messages.password_mismatch,
    path: ["confirmPassword"],
  })
}

export const userPasswordSchema = buildUserPasswordSchema()

export const updateUserSchema = userSchema.partial()

export type UserFormData = z.infer<typeof userSchema>
export type UserCreateFormData = z.infer<typeof userCreateSchema>
export type UpdateUserFormData = z.infer<typeof updateUserSchema>
export type UserPasswordFormData = z.infer<typeof userPasswordSchema>
