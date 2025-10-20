import {mysqlTable, int, varchar, text, timestamp} from "drizzle-orm/mysql-core"
import {id, createdAt, updatedAt} from "@/drizzle/schemaHelpers";

export const districts = mysqlTable("districts", {
  id,
  name: varchar("name", {length: 150}).notNull(),
  description: text("description"),
  createdAt,
  updatedAt,
})

export type Districts = typeof districts.$inferSelect
export type NewDistrict = typeof districts.$inferInsert
