import { mysqlTable, int, varchar, text, timestamp } from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers";

export const responsibilities = mysqlTable("responsibilities", {
  id, 
  name: varchar("name", {length: 150}).notNull(),
  createdAt,
  updatedAt,
})

export type Responsibilities = typeof responsibilities.$inferSelect
export type NewResponsibility = typeof responsibilities.$inferInsert
