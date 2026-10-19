import { z } from "zod";

export const getAbsenceSchema = (
  t: (key: string, values?: Record<string, string | number>) => string,
  options?: {
    maxVacationDays?: number;
  }
) =>
  z
    .object({
      church_id: z
        .number({
          error: t("absences.validation.church_required"),
        })
        .min(1, { message: t("absences.validation.church_required") }),
      absentable_type: z.enum(["employee", "pastor"]),
      absentable_id: z
        .number({
          error: t("absences.validation.person_required"),
        })
        .min(1, { message: t("absences.validation.person_required") }),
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
      start_date: z
        .string()
        .min(1, { message: t("absences.validation.date_range_required") }),
      end_date: z
        .string()
        .min(1, { message: t("absences.validation.date_range_required") }),
      days_count: z
        .number({
          error: t("absences.validation.invalid_days"),
        })
        .positive({ message: t("absences.validation.invalid_days") }),
      is_paid: z.boolean(),
      reason: z.string().optional().nullable(),
      entity_name: z.string().optional().nullable(),
      notes: z.string().optional().nullable(),
      certificate: z.custom<File | null>().optional().nullable(),
    })
    .refine(
      (data) => {
        if (!data.start_date || !data.end_date) return true;
        return new Date(data.end_date) >= new Date(data.start_date);
      },
      {
        message: t("absences.validation.end_date_after_start"),
        path: ["end_date"],
      }
    )
    .refine(
      (data) => {
        if (
          data.category === "vacation" &&
          options?.maxVacationDays !== undefined
        ) {
          return data.days_count <= options.maxVacationDays;
        }
        return true;
      },
      {
        message: t("absences.validation.insufficient_vacation_days", {
          available: options?.maxVacationDays ?? 0,
        }),
        path: ["days_count"],
      }
    );

export const absenceSchema = getAbsenceSchema((k) => k);
export type AbsenceFormData = z.infer<typeof absenceSchema>;
