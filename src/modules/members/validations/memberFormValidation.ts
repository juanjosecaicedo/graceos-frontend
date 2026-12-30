import { z } from "zod";
import type { TFunction } from "@/context/i18n-context";
import { MARITAL_STATUS_VALUES } from "@/modules/members/types/members";

const getColorSchema = (t: TFunction) =>
  z.string().regex(/^#[0-9A-F]{6}$/i, t("members.validation.invalid_color")).default("#3B82F6");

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
    maritalStatus: z.enum(MARITAL_STATUS_VALUES).optional(),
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
      spiritualLevel: z.enum(["new_believer", "growing", "mature", "leader", "unassigned"]).default("new_believer"),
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
    // Optional as a whole, but a phone without a name does not say whose it is.
    emergencyContact: z
      .object({
        name: z.string().trim().default(""),
        phone: z.string().trim().default(""),
        relationship: z.string().trim().default(""),
      })
      .refine(({ name, phone, relationship }) => name || (!phone && !relationship), {
        path: ["name"],
        message: t("members.validation.emergency_contact_name"),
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

export type MemberFormValues = z.infer<ReturnType<typeof getMemberFormSchema>>;
