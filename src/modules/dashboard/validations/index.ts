import { z } from "zod"

export const dashboardSettingsSchema = (_t: (key: string) => string) => z.object({
  enable_income_widget: z.boolean(),
  enable_expense_widget: z.boolean(),
  enable_donation_widget: z.boolean(),
})
