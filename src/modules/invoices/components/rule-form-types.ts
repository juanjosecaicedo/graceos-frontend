import { z } from "zod";

export const ruleConditionSchema = z.object({
  field: z.string(),
  operator: z.string(),
  value: z.any(),
});

export const ruleActionSchema = z.object({
  type: z.string(),
  field: z.string().optional(),
  value: z.any().optional(),
});

export const ruleFormSchema = z.object({
  name: z.string().min(1),
  church_id: z.number().optional(),
  description: z.string().optional(),
  priority: z.number().min(0),
  active: z.boolean(),
  conditions: z.array(ruleConditionSchema).min(1),
  actions: z.array(ruleActionSchema).min(1),
});

export type RuleFormData = z.infer<typeof ruleFormSchema>;
export type RuleConditionItem = z.infer<typeof ruleConditionSchema>;
export type RuleActionItem = z.infer<typeof ruleActionSchema>;

