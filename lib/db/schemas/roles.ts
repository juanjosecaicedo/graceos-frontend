import { mysqlTable, int, varchar, json, timestamp } from "drizzle-orm/mysql-core"

export const roles = mysqlTable("roles", {
  id: int("id").primaryKey().autoincrement(),
  name: varchar("name", { length: 100 }).notNull(),
  color: varchar("color", { length: 20 }).notNull().default("#3B82F6"),
  permissions: json("permissions").$type<string[]>().notNull().default("[]"),
  system: int("system").notNull().default(0), // 0 = custom, 1 = system
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
})

export type Role = typeof roles.$inferSelect
export type NewRole = typeof roles.$inferInsert
