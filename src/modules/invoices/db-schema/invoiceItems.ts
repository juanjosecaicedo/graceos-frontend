import { mysqlTable, varchar, int, decimal, json, text } from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers";
import { invoices } from "./invoices";

export const invoiceItems = mysqlTable("invoice_items", {
  id,

  // Relationship
  invoiceId: int("invoice_id").notNull().references(() => invoices.id, {
    onDelete: 'cascade',
    onUpdate: 'cascade',
  }),

  // Source tracking (expense/income linked to this item)
  sourceType: varchar("source_type", { length: 20 }), // 'expense' | 'income'
  sourceId: int("source_id"), // FK to expense or income id

  // Item details
  sku: varchar("sku", { length: 100 }),
  description: text("description").notNull(),
  quantity: decimal("quantity", { precision: 10, scale: 2 }).notNull(),
  unitPrice: decimal("unit_price", { precision: 12, scale: 2 }).notNull(),

  // Pricing
  originalPrice: decimal("original_price", { precision: 12, scale: 2 }),
  discountRate: decimal("discount_rate", { precision: 5, scale: 2 }), // Percentage
  discountAmount: decimal("discount_amount", { precision: 12, scale: 2 }),

  // Amounts
  subtotal: decimal("subtotal", { precision: 12, scale: 2 }).notNull(),
  taxAmount: decimal("tax_amount", { precision: 12, scale: 2 }),
  total: decimal("total", { precision: 12, scale: 2 }).notNull(),

  // Tax information
  taxCategory: varchar("tax_category", { length: 50 }), // IVA, INC, etc.
  taxRate: decimal("tax_rate", { precision: 5, scale: 2 }), // Percentage

  // Additional data
  measuringUnit: varchar("measuring_unit", { length: 50 }), // Unit of measure (CEN, UND, etc.)
  taxes: json("taxes"), // Array of tax objects for complex scenarios
  retentions: json("retentions"), // Array of retention objects

  // Metadata
  createdAt,
  updatedAt,
})

export type InvoiceItems = typeof invoiceItems.$inferSelect
export type NewInvoiceItem = typeof invoiceItems.$inferInsert
