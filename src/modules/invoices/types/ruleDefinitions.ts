export interface InvoiceRule {
  id?: number
  churchId?: number
  name: string
  description?: string
  conditions: RuleCondition[]
  actions: RuleAction[]
  priority: number
  active: boolean
  createdAt?: Date
  updatedAt?: Date
}

export interface RuleCondition {
  field: string
  operator: RuleOperator
  value: unknown
  logicalOperator?: "AND" | "OR"
}

export type RuleOperator =
  | "equals"
  | "notEquals"
  | "contains"
  | "notContains"
  | "greaterThan"
  | "lessThan"
  | "greaterThanOrEqual"
  | "lessThanOrEqual"
  | "in"
  | "notIn"
  | "startsWith"
  | "endsWith"
  | "isEmpty"
  | "isNotEmpty"

export interface RuleAction {
  type: RuleActionType
  field?: string
  value?: unknown
  operation?: "set" | "add" | "subtract" | "multiply" | "divide" | "append"
}

export type RuleActionType =
  | "setField"
  | "calculateTax"
  | "applyDiscount"
  | "setCustomer"
  | "addItem"
  | "setPaymentTerms"
  | "addNote"
  | "setCategory"
  | "transform"

