import { mysqlTable, varchar, int, text, boolean } from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers";
import { churches } from "@/modules/churches/db-schema/churches";

export const invoiceRules = mysqlTable("invoice_rules", {
  id,

  // Relationship
  churchId: int("church_id").references(() => churches.id, {
    onDelete: 'cascade',
    onUpdate: 'cascade',
  }),

  // Rule identification
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),

  // Rule configuration
  conditions: text("conditions").notNull(), // JSON string with condition configuration
  actions: text("actions").notNull(), // JSON string with action configuration

  // Execution
  priority: int("priority").notNull().default(0), // Lower number = higher priority
  active: boolean("active").notNull().default(true),

  // Metadata
  createdAt,
  updatedAt,
})

export type InvoiceRules = typeof invoiceRules.$inferSelect
export type NewInvoiceRule = typeof invoiceRules.$inferInsert
