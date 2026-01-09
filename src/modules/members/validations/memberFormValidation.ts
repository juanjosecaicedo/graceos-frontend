import { z } from "zod"

// Helper schemas
const COLOR_SCHEMA = z.string()
  .regex(/^#[0-9A-F]{6}$/i, "Debe ser un color hexadecimal válido")
  .default("#3B82F6")

const OPTIONAL_STRING = z.string().optional().or(z.literal(""))

// Step 1: Información Personal
export const personalInfoSchema = z.object({
  firstName: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  lastName: z.string().min(2, "El apellido debe tener al menos 2 caracteres"),
  documentType: z.enum(["cedula", "pasaporte", "cedula_extranjeria", "tarjeta_identidad", "otro"]).optional(),
  documentNumber: z.string().default(""),
  email: z.email("Correo electrónico inválido").or(z.literal("")).default(""),
  phone: z.string().default(""),
  address: z.string().default(""),
  birthDate: z.string().default(""),
  gender: z.enum(["masculino", "femenino", "otro"]).optional(),
  maritalStatus: z.enum(["soltero", "casado", "divorciado", "viudo"]).optional(),
  color: z.string().regex(/^#[0-9A-F]{6}$/i, "Debe ser un color hexadecimal válido").default("#3B82F6"),
  churchId: z.number().nullable().default(null),
})

// Step 2: Información Ministerial
export const ministerialInfoSchema = z.object({
  membershipDate: z.string().default(() => new Date().toISOString().split("T")[0]),
  baptized: z.boolean().default(false),
  baptismDate: z.string().default(""),
  spiritualLevel: z.enum(["new_believer", "growing", "mature", "leader"]).default("new_believer"),
  isPastor: z.boolean().default(false),
  skills: z.string().default(""),
  availability: z.string().default(""),
})

// Step 3: Información de Empleo
export const employmentInfoSchema = z.object({
  isEmployee: z.boolean().default(false),
  employeeId: z.string().default(""),
  position: z.string().default(""),
  department: z.string().default(""),
  hireDate: z.string().default(""),
  salary: z.string().default(""),
  employmentStatus: z.enum(["activo", "inactivo", "terminado", "en_licencia"]).optional(),
})

// Step 4: Información Adicional
export const additionalInfoSchema = z.object({
  emergencyContact: z.string().min(1, "El contacto de emergencia es requerido"),
  status: z.enum(["activo", "inactivo", "transferido"]).default("activo"),
  notes: z.string().default(""),
})

// Schema completo combinando todos los steps
export const memberFormSchema = z.object({
  personal: personalInfoSchema,
  ministerial: ministerialInfoSchema,
  employment: employmentInfoSchema,
  additional: additionalInfoSchema,
})

export const memberStatsQuerySchema = z.object({
  churchId: z.coerce.number().optional(),
})

export type MemberFormValues = z.infer<typeof memberFormSchema>
export type PersonalInfoFormData = z.infer<typeof personalInfoSchema>
export type MinisterialInfoFormData = z.infer<typeof ministerialInfoSchema>
export type EmploymentInfoFormData = z.infer<typeof employmentInfoSchema>
export type AdditionalInfoFormData = z.infer<typeof additionalInfoSchema>
