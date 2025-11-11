import { mysqlTable, varchar, text, int, tinyint } from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers";
import { churches } from "@/modules/churches/db-schema/churches"

export const churchMeta = mysqlTable("church_meta", {
  id,
  churchId: int("church_id").notNull().references(() => churches.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 100 }).notNull(),
  value: text("value"),
  visible: tinyint("visible").default(1).notNull(),
  createdAt,
  updatedAt,
})

export type ChurchMeta = typeof churchMeta.$inferSelect
export type NewChurchMeta = typeof churchMeta.$inferInsert
