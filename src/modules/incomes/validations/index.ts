import { baseQuerySchema } from "@/lib/zod-validations"
import { z } from "zod"
import type { TFunction } from "@/context/i18n-context"
import { defaultIncomeT } from "./incomeValidationMessages"

export {
  getIncomeCategorySchema,
  incomeCategorySchema,
  financeCategoriesQuerySchema,
  type IncomeCategoryFormData,
} from "./incomeCategoryValidation"

const getAmountNumber = (t: TFunction) =>
  z.number({ message: t("incomes.validation.amount_required") })
    .positive(t("incomes.validation.amount_positive"))

export const getBaseIncomeSchema = (t: TFunction = defaultIncomeT) =>
  z.object({
    name: z.string().min(2, t("incomes.validation.name_required")),
    categoryId: z.number({ message: t("incomes.validation.category_required") }).min(1, t("incomes.validation.category_required")),
    amount: getAmountNumber(t),
    date: z.date({ message: t("incomes.validation.date_invalid") }).refine((d) => !isNaN(d.getTime()), t("incomes.validation.date_invalid")),
    donor: z.string().optional(),
    memberId: z.number().optional(),
    churchId: z.number({ message: t("incomes.validation.church_required") }).min(1, t("incomes.validation.church_required")),
  })

export const baseIncomeSchema = getBaseIncomeSchema()

export const getIncomeSchema = (t: TFunction = defaultIncomeT) =>
  getBaseIncomeSchema(t).refine(
    (data) => Boolean(data.donor?.trim()) || data.memberId !== undefined,
    { message: t("incomes.validation.donor_or_member_required"), path: ["donor"] }
  )

export const incomeSchema = getIncomeSchema()

export const getIncomeMultipleSchema = (t: TFunction = defaultIncomeT) =>
  z.object({
    name: z.string().min(1, t("incomes.validation.name_required")),
    churchId: z.number({ message: t("incomes.validation.church_required") }).min(1, t("incomes.validation.church_required")),
    categoryId: z.number({ message: t("incomes.validation.category_required") }).min(1, t("incomes.validation.category_required")),
    incomes: z.array(
      z.object({
        donor: z.string().optional(),
        memberId: z.number().optional(),
        amount: getAmountNumber(t),
        date: z.date({ message: t("incomes.validation.date_invalid") }).refine((d) => !isNaN(d.getTime()), t("incomes.validation.date_invalid")),
      }).refine(
        (data) => Boolean(data.donor?.trim()) || data.memberId !== undefined,
        { message: t("incomes.validation.donor_or_member_required"), path: ["donor"] }
      )
    ).min(1, t("incomes.validation.min_one_income")),
  })

export const incomeMultipleSchema = getIncomeMultipleSchema()

export const incomeQuerySchema = baseQuerySchema.extend({
  memberId: z.string().optional(),
  churchId: z.string().optional(),
  uninvoiced: z.string().optional(),
})

export const incomeStatsQuerySchema = baseQuerySchema.extend({
  churchId: z.string().optional(),
})

export type IncomeFormData = z.infer<typeof incomeSchema>
export type IncomeMultipleFormData = z.infer<typeof incomeMultipleSchema>
