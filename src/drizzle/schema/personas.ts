import { mysqlTable, int, varchar, text, timestamp } from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers";

export const personas = mysqlTable("personas", {
  id, 
  name: varchar("name", { length: 150 }).notNull(),
  createdAt,
  updatedAt,
})

export type Personas = typeof personas.$inferSelect
export type NewPersona = typeof personas.$inferInsert
