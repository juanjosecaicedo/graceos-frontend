import { z } from "zod"
import type { TFunction } from "@/context/i18n-context"

const getColorSchema = (t: TFunction) => z.string()
  .regex(/^#[0-9A-F]{6}$/i, t("members.validation.invalid_color") || "Debe ser un color hexadecimal válido")
  .default("#3B82F6")

export const getMemberFormSchema = (t: TFunction) => {
  const personalInfoSchema = z.object({
    firstName: z.string().min(2, t("members.validation.first_name_min") || "El nombre debe tener al menos 2 caracteres"),
    lastName: z.string().min(2, t("members.validation.last_name_min") || "El apellido debe tener al menos 2 caracteres"),
    documentType: z.enum(["national_id", "passport", "foreign_id", "identity_card", "other"]).optional(),
    documentNumber: z.string().default(""),
    email: z.email(t("members.validation.invalid_email") || "Correo electrónico inválido").or(z.literal("")).default(""),
    phone: z.string().default(""),
    address: z.string().default(""),
    birthDate: z.string().default(""),
    gender: z.enum(["male", "female", "other"]).optional(),
    maritalStatus: z.enum(["single", "married", "divorced", "widowed"]).optional(),
    color: getColorSchema(t),
    churchId: z.number().nullable().default(null),
  })

  const ministerialInfoSchema = z.object({
    membershipDate: z.string().default(() => new Date().toISOString().split("T")[0]),
    baptized: z.boolean().default(false),
    baptismDate: z.string().default(""),
    spiritualLevel: z.enum(["new_believer", "growing", "mature", "leader"]).default("new_believer"),
    isPastor: z.boolean().default(false),
    skills: z.array(z.string()).default([]),
    availability: z.string().default(""),
  })

  const employmentInfoSchema = z.object({
    isEmployee: z.boolean().default(false),
    employeeId: z.string().default(""),
    position: z.string().default(""),
    department: z.string().default(""),
    hireDate: z.string().default(""),
    salary: z.string().default(""),
    employmentStatus: z.enum(["active", "inactive", "terminated", "on_leave"]).optional(),
  })

  const additionalInfoSchema = z.object({
    emergencyContact: z.object({
      name: z.string().min(1, t("members.validation.emergency_contact_required") || "El nombre del contacto es requerido"),
      phone: z.string().default(""),
      relationship: z.string().default(""),
    }),
    status: z.enum(["active", "inactive", "transferred"]).default("active"),
    notes: z.string().default(""),
  })

  return z.object({
    personal: personalInfoSchema,
    ministerial: ministerialInfoSchema,
    employment: employmentInfoSchema,
    additional: additionalInfoSchema,
  })
}

// Fallback schema for type inference
export const memberFormSchema = z.object({
  personal: z.object({
    firstName: z.string(),
    lastName: z.string(),
    documentType: z.enum(["national_id", "passport", "foreign_id", "identity_card", "other"]).optional(),
    documentNumber: z.string(),
    email: z.string(),
    phone: z.string(),
    address: z.string(),
    birthDate: z.string(),
    gender: z.enum(["male", "female", "other"]).optional(),
    maritalStatus: z.enum(["single", "married", "divorced", "widowed"]).optional(),
    color: z.string(),
    churchId: z.number().nullable(),
  }),
  ministerial: z.object({
    membershipDate: z.string(),
    baptized: z.boolean(),
    baptismDate: z.string(),
    spiritualLevel: z.enum(["new_believer", "growing", "mature", "leader"]),
    isPastor: z.boolean(),
    skills: z.array(z.string()),
    availability: z.string(),
  }),
  employment: z.object({
    isEmployee: z.boolean(),
    employeeId: z.string(),
    position: z.string(),
    department: z.string(),
    hireDate: z.string(),
    salary: z.string(),
    employmentStatus: z.enum(["active", "inactive", "terminated", "on_leave"]).optional(),
  }),
  additional: z.object({
    emergencyContact: z.object({
      name: z.string(),
      phone: z.string(),
      relationship: z.string(),
    }),
    status: z.enum(["active", "inactive", "transferred"]),
    notes: z.string(),
  }),
})

export const memberStatsQuerySchema = z.object({
  churchId: z.coerce.number().optional(),
})

export type MemberFormValues = z.infer<typeof memberFormSchema>
export type PersonalInfoFormData = MemberFormValues['personal']
export type MinisterialInfoFormData = MemberFormValues['ministerial']
export type EmploymentInfoFormData = MemberFormValues['employment']
export type AdditionalInfoFormData = MemberFormValues['additional']
