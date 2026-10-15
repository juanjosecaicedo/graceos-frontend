import { z } from "zod";

/**
 * Schema for invoice items
 */
export const invoiceItemSchema = z.object({
  sku: z.string().optional(),
  description: z.string().min(1, "Description is required"),
  quantity: z.number().positive("Quantity must be positive"),
  unitPrice: z.number().nonnegative("Unit price cannot be negative"),
  taxRate: z.number().min(0).max(100).optional(),
  discountRate: z.number().min(0).max(100).optional(),
  measuringUnit: z.string().optional(),
  sourceType: z.enum(["expense", "income"]).optional(),
  sourceId: z.number().optional(),
});

/**
 * Schema for creating a new invoice
 */
export const createInvoiceSchema = z.object({
  invoiceType: z.enum(["sale", "purchase"]).optional(),
  churchId: z.number().optional(),
  commercialUserId: z.number().optional(),
  issueDate: z.string().or(z.date()),
  dueDate: z.string().or(z.date()).optional(),
  totalAmount: z.number().positive("Total amount must be positive"),

  // Customer information
  customerName: z.string().optional(),
  customerIdentification: z.string().optional(),
  customerEmail: z.string().email().optional(),

  // Items
  items: z.array(invoiceItemSchema).min(1, "At least one item is required").optional(),

  // Optional fields
  notes: z.string().optional(),
  internalNotes: z.string().optional(),
  prefix: z.string().optional(),

  // Options
  applyRules: z.boolean().optional(),
  sendImmediately: z.boolean().optional(),
});

/**
 * Schema for generating invoice from expense
 */
export const generateFromExpenseSchema = z.object({
  expenseId: z.number().positive("Valid expense ID is required"),
  churchId: z.number().optional(),
  applyRules: z.boolean().optional(),
  sendImmediately: z.boolean().optional(),
});

/**
 * Schema for sending invoice to provider
 */
export const sendInvoiceSchema = z.object({
  provider: z.enum(["dataico", "siigo"]).optional(),
  sendEmail: z.boolean().optional(),
  emailAddresses: z.array(z.string().email()).optional(),
});

/**
 * Schema for updating an invoice
 */
export const updateInvoiceSchema = z.object({
  status: z.enum(["draft", "sent", "paid", "cancelled", "error"]).optional(),
  customerName: z.string().optional(),
  customerIdentification: z.string().optional(),
  customerEmail: z.string().email().optional(),
  commercialUserId: z.number().optional(),
  notes: z.string().optional(),
  internalNotes: z.string().optional(),
  dueDate: z.string().or(z.date()).optional(),
});

/**
 * Schema for query parameters
 */
export const invoicesQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  perPage: z.coerce.number().min(1).max(100).default(10),
  search: z.string().optional(),
  status: z.string().optional(),
  provider: z.string().optional(),
  invoiceType: z.string().optional(),
  churchId: z.coerce.number().optional(),
});

/**
 * Schema for invoice rules
 */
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
});

/**
 * Type inference for create schema
 */
export type CreateInvoiceInput = z.infer<typeof createInvoiceSchema>;

/**
 * Type inference for update schema
 */
export type UpdateInvoiceInput = z.infer<typeof updateInvoiceSchema>;

/**
 * Type inference for query schema
 */
export type InvoiceQueryInput = z.infer<typeof invoicesQuerySchema>;

/**
 * Type inference for generate from expense schema
 */
export type GenerateFromExpenseInput = z.infer<typeof generateFromExpenseSchema>;

/**
 * Type inference for send invoice schema
 */
export type SendInvoiceInput = z.infer<typeof sendInvoiceSchema>;

/**
 * Type inference for invoice rule schema
 */
export type CreateInvoiceRuleInput = z.infer<typeof createInvoiceRuleSchema>;
