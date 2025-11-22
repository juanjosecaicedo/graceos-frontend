import { mysqlTable, int, varchar, decimal, boolean, date, text } from "drizzle-orm/mysql-core"
import { id, color, createdAt, updatedAt } from "@/drizzle/schemaHelpers";
import { members } from "@/modules/members/db-schema/members";
import { relations } from "drizzle-orm";
import { churches } from "@/modules/churches/db-schema/churches";

export const incomeCategories = mysqlTable("income_categories", {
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

export const incomes = mysqlTable("incomes", {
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
  donor: varchar("donor", { length: 150 }).default(""),
  date: date("date").notNull(),
  categoryId: int("category_id").references(() => incomeCategories.id).notNull(),
  memberId: int("member_id"),
  createdAt,
  updatedAt,
})

export const incomesRelations = relations(incomes, ({ one }) => ({
  member: one(members, {
    fields: [incomes.memberId],
    references: [members.id]
  }),
  category: one(incomeCategories, {
    fields: [incomes.categoryId],
    references: [incomeCategories.id]
  })
}));

export type IncomeCategories = typeof incomeCategories.$inferSelect
export type NewIncomeCategory = typeof incomeCategories.$inferInsert
export type Incomes = typeof incomes.$inferSelect
export type NewIncome = typeof incomes.$inferInsert
