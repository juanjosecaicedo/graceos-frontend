import {mysqlTable, int, varchar, text, timestamp, boolean} from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers";

export const paymentMethods = mysqlTable("payment_methods", {
  id, 
  name: varchar("name", { length: 150 }).notNull(),
  description: text("description"),
  active: boolean("active").default(true),
  createdAt,
  updatedAt,
})

export type PaymentMethods = typeof paymentMethods.$inferSelect
export type NewPaymentMethod = typeof paymentMethods.$inferInsert
