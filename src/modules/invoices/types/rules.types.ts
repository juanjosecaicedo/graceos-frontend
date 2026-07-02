/**
 * Invoice Rules Engine Types
 * Defines the structure for dynamic billing rules
 */

// ============================================================================
// Rule Definition
// ============================================================================

export interface InvoiceRule {
  id?: number;
  churchId?: number;
  name: string;
  description?: string;
  conditions: RuleCondition[];
  actions: RuleAction[];
  priority: number;
  active: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

// ============================================================================
// Conditions
// ============================================================================

export interface RuleCondition {
  field: string; // e.g., "sourceType", "expense.categoryId", "amount"
  operator: RuleOperator;
  value: unknown;
  logicalOperator?: "AND" | "OR"; // How to combine with next condition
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
  | "isNotEmpty";

// ============================================================================
// Actions
// ============================================================================

export interface RuleAction {
  type: RuleActionType;
  field?: string; // Target field to modify
  value?: unknown; // Value to set or use in calculation
  operation?: "set" | "add" | "subtract" | "multiply" | "divide" | "append";
}

export type RuleActionType =
  | "setField" // Set a specific field value
  | "calculateTax" // Calculate tax based on configuration
  | "applyDiscount" // Apply discount
  | "setCustomer" // Set customer information
  | "addItem" // Add invoice item
  | "setPaymentTerms" // Set payment terms
  | "addNote" // Add note to invoice
  | "setCategory" // Set invoice category
  | "transform"; // Custom transformation

// ============================================================================
// Rule Context
// ============================================================================

export interface RuleContext {
  // Source information
  sourceType: "expense" | "income" | "custom" | "manual";
  sourceId?: number;
  sourceData?: unknown;

  // Invoice being built
  invoice: Partial<InvoiceData>;
  items: Partial<InvoiceItemData>[];

  // Church context
  churchId?: number;
  churchSettings?: unknown;

  // Additional context
  metadata?: Record<string, unknown>;
}

export interface InvoiceData {
  churchId?: number;
  commercialUserId?: number;
  invoiceNumber?: string;
  prefix?: string;
  status: string;
  provider?: string;
  subtotalAmount?: number;
  taxAmount?: number;
  totalAmount: number;
  issueDate: string;
  dueDate?: string;
  customerName?: string;
  customerIdentification?: string;
  customerEmail?: string;
  notes?: string;
  internalNotes?: string;
  data?: unknown;
  errorMessage?: string;
  providerInvoiceId?: string;
  providerResponse?: unknown;
  sentAt?: Date | string;
}

export interface InvoiceItemData {
  sku?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  originalPrice?: number;
  discountRate?: number;
  discountAmount?: number;
  subtotal: number;
  taxAmount?: number;
  total: number;
  taxCategory?: string;
  taxRate?: number;
  measuringUnit?: string;
  taxes?: unknown[];
  retentions?: unknown[];
}

// ============================================================================
// Rule Evaluation Result
// ============================================================================

export interface RuleEvaluationResult {
  matched: boolean;
  rule: InvoiceRule;
  appliedActions: RuleAction[];
  errors?: string[];
}

export interface RuleEngineResult {
  success: boolean;
  evaluations: RuleEvaluationResult[];
  modifiedInvoice: Partial<InvoiceData>;
  modifiedItems: Partial<InvoiceItemData>[];
  errors: string[];
}

// ============================================================================
// Rule Templates
// ============================================================================

export interface RuleTemplate {
  id: string;
  name: string;
  description: string;
  category: RuleTemplateCategory;
  conditions: RuleCondition[];
  actions: RuleAction[];
  configurable: {
    field: string;
    label: string;
    type: "text" | "number" | "select" | "boolean";
    options?: { label: string; value: unknown }[];
  }[];
}

export type RuleTemplateCategory =
  | "expense-mapping"
  | "tax-calculation"
  | "customer-assignment"
  | "pricing"
  | "categorization"
  | "automation";

// ============================================================================
// Helper Types
// ============================================================================

export interface RuleValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface FieldMapping {
  sourceField: string;
  targetField: string;
  transform?: (value: unknown) => unknown;
}
