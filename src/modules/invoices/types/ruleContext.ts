import type { InvoiceRule, RuleAction } from "./ruleDefinitions"

export * from "./ruleTemplates"

export interface RuleContext {
  sourceType: "expense" | "income" | "custom" | "manual"
  sourceId?: number
  sourceData?: unknown
  invoice: Partial<InvoiceData>
  items: Partial<InvoiceItemData>[]
  churchId?: number
  churchSettings?: unknown
  metadata?: Record<string, unknown>
}

export interface InvoiceData {
  churchId?: number
  commercialUserId?: number
  invoiceNumber?: string
  prefix?: string
  status: string
  provider?: string
  subtotalAmount?: number
  taxAmount?: number
  totalAmount: number
  issueDate: string
  dueDate?: string
  customerName?: string
  customerIdentification?: string
  customerEmail?: string
  notes?: string
  internalNotes?: string
  data?: unknown
  errorMessage?: string
  providerInvoiceId?: string
  providerResponse?: unknown
  sentAt?: Date | string
}

export interface InvoiceItemData {
  sku?: string
  description: string
  quantity: number
  unitPrice: number
  originalPrice?: number
  discountRate?: number
  discountAmount?: number
  subtotal: number
  taxAmount?: number
  total: number
  taxCategory?: string
  taxRate?: number
  measuringUnit?: string
  taxes?: unknown[]
  retentions?: unknown[]
}

export interface RuleEvaluationResult {
  matched: boolean
  rule: InvoiceRule
  appliedActions: RuleAction[]
  errors?: string[]
}

export interface RuleEngineResult {
  success: boolean
  evaluations: RuleEvaluationResult[]
  modifiedInvoice: Partial<InvoiceData>
  modifiedItems: Partial<InvoiceItemData>[]
  errors: string[]
}
