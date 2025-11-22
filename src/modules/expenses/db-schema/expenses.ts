import { mysqlTable, int, varchar, text, boolean, decimal, date } from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt, color } from "@/drizzle/schemaHelpers";
import { churches } from "@/modules/churches/db-schema/churches";

export const expenseCategories = mysqlTable("expense_categories", {
  id,
  churchId: int("church_id").references(() => churches.id, {
    onUpdate: "cascade",
    onDelete: "set null"
  }),
  name: varchar("name", { length: 150 }).unique().notNull(),
  description: text("description"),
  color,
  visible: boolean("visible").default(true),
  createdAt,
  updatedAt,
})

export const expenses = mysqlTable("expenses", {
  id,
  churchId: int("church_id").references(() => churches.id, {
    onUpdate: "cascade",
    onDelete: "set null"
  }),
  name: varchar("name", { length: 150 }).notNull(),
  amount: decimal("amount", {
    precision: 10,
    scale: 2
  }).notNull(),
  date: date("date").notNull(),
  categoryId: int("category_id").references(() => expenseCategories.id).notNull(),
  createdAt,
  updatedAt,
})

export type ExpenseCategories = typeof expenseCategories.$inferSelect
export type NewExpenseCategory = typeof expenseCategories.$inferInsert
export type Expenses = typeof expenses.$inferSelect
export type NewExpense = typeof expenses.$inferInsert
