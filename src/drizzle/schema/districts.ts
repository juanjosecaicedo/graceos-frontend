import { mysqlTable, int, varchar, text, timestamp } from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers";
import { members } from "../schema";

export const districts = mysqlTable("districts", {
  id,
  name: varchar("name", { length: 150 }).notNull(),
  description: text("description"),
  coordinator: int("coordinator").references(() => members.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  createdAt,
  updatedAt,
})

export type Districts = typeof districts.$inferSelect
export type NewDistrict = typeof districts.$inferInsert
