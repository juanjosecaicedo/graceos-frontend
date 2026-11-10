import { z } from "zod"

export const createInvoiceRuleSchema = z.object({
  churchId: z.number().optional(),
  name: z.string().min(1, "Rule name is required"),
  description: z.string().optional(),
  conditions: z.array(z.object({
    field: z.string(),
    operator: z.string(),
    value: z.any(),
    logicalOperator: z.enum(["AND", "OR"]).optional(),
  })).min(1, "At least one condition is required"),
  actions: z.array(z.object({
    type: z.string(),
    field: z.string().optional(),
    value: z.any().optional(),
    operation: z.string().optional(),
  })).min(1, "At least one action is required"),
  priority: z.number().default(0),
  active: z.boolean().default(true),
})

export type CreateInvoiceRuleInput = z.infer<typeof createInvoiceRuleSchema>

