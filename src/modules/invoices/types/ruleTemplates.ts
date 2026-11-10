import type { RuleCondition, RuleAction } from "./ruleDefinitions"

export interface RuleTemplate {
  id: string
  name: string
  description: string
  category: RuleTemplateCategory
  conditions: RuleCondition[]
  actions: RuleAction[]
  configurable: {
    field: string
    label: string
    type: "text" | "number" | "select" | "boolean"
    options?: { label: string; value: unknown }[]
  }[]
}

export type RuleTemplateCategory =
  | "expense-mapping"
  | "tax-calculation"
  | "customer-assignment"
  | "pricing"
  | "categorization"
  | "automation"

export interface RuleValidationResult {
  valid: boolean
  errors: string[]
  warnings: string[]
}

export interface FieldMapping {
  sourceField: string
  targetField: string
  transform?: (value: unknown) => unknown
}

