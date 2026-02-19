import { mysqlTable, varchar, int, date, decimal, json, text, timestamp } from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers";
import { commercialUsers } from "@/modules/commercial-users/db-schema/commercialUsers";
import { churches } from "@/modules/churches/db-schema/churches";

export const invoices = mysqlTable("invoices", {
  id,

  // Relationships
  churchId: int("church_id").references(() => churches.id, {
    onDelete: 'set null',
    onUpdate: 'cascade',
  }),
  commercialUserId: int("commercial_user_id").references(() => commercialUsers.id, {
    onDelete: 'set null',
    onUpdate: 'cascade',
  }),

  // Invoice numbering
  invoiceNumber: varchar("invoice_number", { length: 50 }),
  prefix: varchar("prefix", { length: 20 }),

  // Status and provider
  status: varchar("status", { length: 50 }).notNull().default("draft"), // draft, sent, paid, cancelled, error
  provider: varchar("provider", { length: 50 }), // dataico, siigo

  // Financial amounts
  subtotalAmount: decimal("subtotal_amount", { precision: 12, scale: 2 }),
  taxAmount: decimal("tax_amount", { precision: 12, scale: 2 }),
  totalAmount: decimal("total_amount", { precision: 12, scale: 2 }).notNull(),

  // Dates
  issueDate: date("issue_date").notNull(),
  dueDate: date("due_date"),
  sentAt: timestamp("sent_at"),
  paidAt: timestamp("paid_at"),

  // Provider integration
  providerInvoiceId: varchar("provider_invoice_id", { length: 255 }), // External invoice ID from Dataico/Siigo
  providerResponse: json("provider_response"), // Full API response from provider

  // Customer info (denormalized for quick access)
  customerName: varchar("customer_name", { length: 255 }),
  customerIdentification: varchar("customer_identification", { length: 100 }),
  customerEmail: varchar("customer_email", { length: 255 }),

  // Additional data
  invoiceType: varchar("invoice_type", { length: 50 }), // sale, purchase
  notes: text("notes"),
  internalNotes: text("internal_notes"), // Private notes not sent to provider
  data: json("data"), // Flexible JSON field for additional data

  // Error handling
  errorMessage: text("error_message"),

  // Metadata
  createdAt,
  updatedAt,
})

export type Invoices = typeof invoices.$inferSelect
export type NewInvoice = typeof invoices.$inferInsert
