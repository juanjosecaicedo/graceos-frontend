import { z } from "zod"

export {
  createInvoiceRuleSchema,
  type CreateInvoiceRuleInput,
} from "./invoiceRuleValidation"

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
})

export const createInvoiceSchema = z.object({
  invoiceType: z.enum(["sale", "purchase"]).optional(),
  churchId: z.number().optional(),
  commercialUserId: z.number().optional(),
  issueDate: z.string().or(z.date()),
  dueDate: z.string().or(z.date()).optional(),
  totalAmount: z.number().positive("Total amount must be positive"),
  customerName: z.string().optional(),
  customerIdentification: z.string().optional(),
  customerEmail: z.string().email().optional(),
  items: z.array(invoiceItemSchema).min(1, "At least one item is required").optional(),
  notes: z.string().optional(),
  internalNotes: z.string().optional(),
  prefix: z.string().optional(),
  applyRules: z.boolean().optional(),
  sendImmediately: z.boolean().optional(),
})

export const generateFromExpenseSchema = z.object({
  expenseId: z.number().positive("Valid expense ID is required"),
  churchId: z.number().optional(),
  applyRules: z.boolean().optional(),
  sendImmediately: z.boolean().optional(),
})

export const sendInvoiceSchema = z.object({
  provider: z.enum(["dataico", "siigo"]).optional(),
  sendEmail: z.boolean().optional(),
  emailAddresses: z.array(z.string().email()).optional(),
})

export const updateInvoiceSchema = z.object({
  status: z.enum(["draft", "sent", "paid", "cancelled", "error"]).optional(),
  customerName: z.string().optional(),
  customerIdentification: z.string().optional(),
  customerEmail: z.string().email().optional(),
  commercialUserId: z.number().optional(),
  notes: z.string().optional(),
  internalNotes: z.string().optional(),
  dueDate: z.string().or(z.date()).optional(),
})

export const invoicesQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  perPage: z.coerce.number().min(1).max(100).default(10),
  search: z.string().optional(),
  status: z.string().optional(),
  provider: z.string().optional(),
  invoiceType: z.string().optional(),
  churchId: z.coerce.number().optional(),
})

export type CreateInvoiceInput = z.infer<typeof createInvoiceSchema>
export type UpdateInvoiceInput = z.infer<typeof updateInvoiceSchema>
export type InvoiceQueryInput = z.infer<typeof invoicesQuerySchema>
export type GenerateFromExpenseInput = z.infer<typeof generateFromExpenseSchema>
export type SendInvoiceInput = z.infer<typeof sendInvoiceSchema>
