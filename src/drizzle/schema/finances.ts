import { mysqlTable, int, varchar, decimal, text, date, timestamp } from "drizzle-orm/mysql-core"

export const finances = mysqlTable("finances", {
  id: int("id").primaryKey().autoincrement(),
  type: varchar("type", { length: 20 }).notNull().default("income"), // income | expense
  category: varchar("category", { length: 50 }).notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  notes: text("notes"),
  referenceId: int("reference_id"), // puede apuntar a evento/miembro
  referenceType: varchar("reference_type", { length: 30 }), // event | member
  createdBy: int("created_by"),
  date: date("date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
})

export type Finance = typeof finances.$inferSelect
export type NewFinance = typeof finances.$inferInsert
