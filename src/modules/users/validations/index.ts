import { z } from "zod"

export const COLOR_VALIDATION = z.string().regex(/^#[0-9A-F]{6}$/i, "Debe ser un color hexadecimal válido")

export const userSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  email: z.string().email("Email inválido"),
  phone: z.string().optional(),
  avatar: z.string().optional(),
  color: COLOR_VALIDATION.optional(),
  roles: z.array(z.string()).min(1, "Debe seleccionar al menos un rol"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres").optional(),
  password_confirmation: z.string().optional(),
  request_new_password: z.boolean().optional(),
  is_system: z.boolean().optional(),
  notes: z.string().optional(),
})

export const userCreateSchema = userSchema
  .extend({
    password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
    password_confirmation: z.string().min(6, "La confirmación es requerida"),
  })
  .refine((d) => d.password === d.password_confirmation, {
    message: "Las contraseñas no coinciden",
    path: ["password_confirmation"],
  })

export const userPasswordSchema = z.object({
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"]
})

export const updateUserSchema = userSchema.partial()

export type UserFormData = z.infer<typeof userSchema>
export type UserCreateFormData = z.infer<typeof userCreateSchema>
export type UpdateUserFormData = z.infer<typeof updateUserSchema>
export type UserPasswordFormData = z.infer<typeof userPasswordSchema>
