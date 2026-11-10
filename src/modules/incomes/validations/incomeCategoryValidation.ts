import { baseQuerySchema } from "@/lib/zod-validations"
import { z } from "zod"
import type { TFunction } from "@/context/i18n-context"
import { defaultIncomeT } from "./incomeValidationMessages"

export const getIncomeCategorySchema = (t: TFunction = defaultIncomeT) =>
  z.object({
    name: z.string().min(2, t("incomes.validation.category_name_min")),
    description: z.string().optional(),
    color: z.string().regex(/^#[0-9A-F]{6}$/i, t("incomes.validation.color_invalid")),
    churchId: z.number().optional(),
    visible: z.boolean(),
  })

export const incomeCategorySchema = getIncomeCategorySchema()

export const financeCategoriesQuerySchema = baseQuerySchema.extend({
  visible: z.string().optional(),
})

export type IncomeCategoryFormData = z.infer<typeof incomeCategorySchema>

