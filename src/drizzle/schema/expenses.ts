import {mysqlTable, int, varchar, text, boolean, decimal, date} from "drizzle-orm/mysql-core"
import {id, createdAt, updatedAt, color} from "@/drizzle/schemaHelpers";

export const expenseCategories = mysqlTable("expense_categories", {
  id,
  name: varchar("name", {length: 150}).unique().notNull(),
  description: text("description"),
  color,
  visible: boolean("visible").default(true),
  createdAt,
  updatedAt,
})

export const expenses = mysqlTable("expenses", {
  id,
  name: varchar("name", {length: 150}).notNull(),
  amount: decimal("amount", {
    precision: 10,
    scale: 2
  }).notNull(),
  donor: varchar("donor", {length: 150}).default(""),
  date: date("date").notNull(),
  categoryId: int("category_id").references(() => expenseCategories.id).notNull(),
  memberId: int("member_id"),
  createdAt,
  updatedAt,
})

export type ExpenseCategories = typeof expenseCategories.$inferSelect
export type NewExpenseCategory = typeof expenseCategories.$inferInsert
export type Expenses = typeof expenses.$inferSelect
export type NewExpense = typeof expenses.$inferInsert
