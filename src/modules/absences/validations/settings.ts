import { z } from "zod"

type TranslateFn = (key: string, values?: Record<string, string | number>) => string

export const getAbsenceSettingsSchema = (t: TranslateFn) =>
  z.object({
    vacation_days_per_year: z
      .number({ error: t("absences.validation.invalid_days") })
      .min(1)
      .max(90),
    require_admin_approval: z.boolean(),
    min_advance_days_notice: z
      .number({ error: t("absences.validation.invalid_days") })
      .int()
      .min(0)
      .max(180),
    bereavement_days: z
      .number({ error: t("absences.validation.invalid_days") })
      .int()
      .min(1)
      .max(60),
    paternity_days: z
      .number({ error: t("absences.validation.invalid_days") })
      .int()
      .min(1)
      .max(180),
    maternity_days: z
      .number({ error: t("absences.validation.invalid_days") })
      .int()
      .min(1)
      .max(365),
    max_unpaid_days: z
      .number({ error: t("absences.validation.invalid_days") })
      .int()
      .min(1)
      .max(365),
  })

export const absenceSettingsSchema = getAbsenceSettingsSchema((k) => k)
export type AbsenceSettingsFormValues = z.infer<typeof absenceSettingsSchema>

export const getPublicAbsenceSchema = (
  t: TranslateFn,
  options?: { maxVacationDays?: number }
) =>
  z
    .object({
      category: z.enum(["vacation", "illness", "other"]),
      type: z.enum([
        "vacation",
        "medical_disability",
        "medical_appointment",
        "care_leave",
        "paternity_leave",
        "maternity_leave",
        "family_illness",
        "bereavement",
        "unpaid_leave",
        "personal",
      ]),
      start_date: z.string().min(1, { message: t("absences.validation.date_range_required") }),
      end_date: z.string().min(1, { message: t("absences.validation.date_range_required") }),
      days_count: z
        .number({ error: t("absences.validation.invalid_days") })
        .positive({ message: t("absences.validation.invalid_days") }),
      is_paid: z.boolean().default(true),
      reason: z.string().optional().nullable(),
      entity_name: z.string().optional().nullable(),
      notes: z.string().optional().nullable(),
      certificate: z.custom<File | null>().optional().nullable(),
    })
    .refine((d) => !d.start_date || !d.end_date || new Date(d.end_date) >= new Date(d.start_date), {
      message: t("absences.validation.end_date_after_start"),
      path: ["end_date"],
    })
    .refine(
      (d) =>
        d.category !== "vacation" ||
        options?.maxVacationDays === undefined ||
        options.maxVacationDays <= 0 ||
        d.days_count <= options.maxVacationDays,
      {
        message: t("absences.validation.insufficient_vacation_days", {
          available: options?.maxVacationDays ?? 0,
        }),
        path: ["days_count"],
      }
    )

export type PublicAbsenceFormData = z.infer<ReturnType<typeof getPublicAbsenceSchema>>

