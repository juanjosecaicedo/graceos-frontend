import { mysqlTable, varchar, text } from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers";

export const coreConfigData = mysqlTable("core_config_data", {
  id,
  name: varchar("name", { length: 150 }).unique().notNull(),
  value: text("value").notNull(),
  createdAt,
  updatedAt,
})

export type CoreConfigData = typeof coreConfigData.$inferSelect
export type NewCoreConfigData = typeof coreConfigData.$inferInsert
