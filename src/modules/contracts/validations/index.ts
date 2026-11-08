import { z } from "zod"
import type { TFunction } from "@/context/i18n-context"

export const getContractSchema = (t: TFunction) =>
  z
    .object({
      contract_type: z.enum([
        "permanent",
        "temporary",
        "part_time",
        "volunteer",
        "contractor",
        "intern",
      ]),
      status: z.enum(["active", "expired", "terminated", "pending"]),
      start_date: z
        .string()
        .min(1, { message: t("contracts.validation.start_date_required") }),
      end_date: z.string().optional(),
      salary: z.string().optional(),
      salary_currency: z.string().min(1),
      salary_type: z.enum(["monthly", "weekly", "biweekly", "annual", "hourly"]),
      church_id: z
        .number({ error: t("contracts.validation.church_required") })
        .min(1, { message: t("contracts.validation.church_required") }),
      notes: z.string().optional(),
      benefits: z.array(z.string()).optional(),
    })
    .refine(
      (data) => {
        if (!data.start_date || !data.end_date) return true
        return new Date(data.end_date) > new Date(data.start_date)
      },
      {
        message: t("contracts.validation.end_date_after_start"),
        path: ["end_date"],
      }
    )
    .refine(
      (data) => {
        if (!data.salary || data.salary.trim() === "") return true
        const val = Number(data.salary)
        return !Number.isNaN(val) && val >= 0
      },
      {
        message: t("contracts.validation.invalid_salary"),
        path: ["salary"],
      }
    )

export const contractSchema = getContractSchema((k) => k)
export type ContractFormValues = z.infer<typeof contractSchema>

