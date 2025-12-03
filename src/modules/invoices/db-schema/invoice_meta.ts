import { mysqlTable, varchar, text, int, tinyint } from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers";
import { invoices } from "@/modules/invoices/db-schema/invoices"

export const invoiceMeta = mysqlTable("invoice_meta", {
  id,
  invoiceId: int("invoice_id").notNull().references(() => invoices.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 100 }).notNull(),
  value: text("value"),
  visible: tinyint("visible").default(1).notNull(),
  createdAt,
  updatedAt,
})

export type InvoiceMeta = typeof invoiceMeta.$inferSelect
export type NewInvoiceMeta = typeof invoiceMeta.$inferInsert
