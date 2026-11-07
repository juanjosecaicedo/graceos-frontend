import { z } from "zod";
import type { TFunction } from "@/context/i18n-context";

const getColorSchema = (t: TFunction) =>
  z
    .string()
    .regex(/^#[0-9A-F]{6}$/i, t("members.validation.invalid_color"))
    .default("#3B82F6");

export const getMemberFormSchema = (t: TFunction, isPublic = false) => {
  const personalInfoSchema = z.object({
    firstName: z.string().min(2, t("members.validation.first_name_min")),
    lastName: z.string().min(2, t("members.validation.last_name_min")),
    documentType: z.enum(["national_id", "passport", "foreign_id", "identity_card", "other"]).optional(),
    documentNumber: z.string().default(""),
    email: z.email(t("members.validation.invalid_email")).or(z.literal("")).default(""),
    phone: z.string().default(""),
    address: z.string().default(""),
    birthDate: z.string().default(""),
    gender: z.enum(["male", "female", "other"]).optional(),
    maritalStatus: z.enum(["single", "married", "divorced", "widowed"]).optional(),
    color: getColorSchema(t),
    churchId: isPublic
      ? z.number({ error: t("members.validation.church_required") }).positive(t("members.validation.church_required"))
      : z.number().nullable().default(null),
  });

  const ministerialInfoSchema = z
    .object({
      membershipDate: z.string().min(1, t("members.validation.membership_date_required")).default(""),
      baptized: z.boolean().default(false),
      baptismDate: z.string().default(""),
      spiritualLevel: z.enum(["new_believer", "growing", "mature", "leader"]).default("new_believer"),
      isPastor: z.boolean().default(false),
      skills: z.array(z.string()).default([]),
      availability: z.string().default(""),
    })
    .superRefine((val, ctx) => {
      if (val.baptized && !val.baptismDate) {
        ctx.addIssue({
          code: "custom",
          path: ["baptismDate"],
          message: t("members.validation.baptism_date_required"),
        });
      }
    });

  const additionalInfoSchema = z.object({
    emergencyContact: z.object({
      name: z.string().min(1, t("members.validation.emergency_contact_required")),
      phone: z.string().default(""),
      relationship: z.string().default(""),
    }),
    status: z.enum(["active", "inactive", "transferred"]).default("active"),
    notes: z.string().default(""),
  });

  return z.object({
    personal: personalInfoSchema,
    ministerial: ministerialInfoSchema,
    additional: additionalInfoSchema,
  });
};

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
  additional: z.object({
    emergencyContact: z.object({ name: z.string(), phone: z.string(), relationship: z.string() }),
    status: z.enum(["active", "inactive", "transferred"]),
    notes: z.string(),
  }),
});

export type MemberFormValues = z.infer<typeof memberFormSchema>;
