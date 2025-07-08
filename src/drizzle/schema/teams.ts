import { mysqlTable, serial, varchar, text, timestamp, boolean, int } from "drizzle-orm/mysql-core"

export const teams = mysqlTable("teams", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  leaderId: int("leader_id"),
  category: varchar("category", { length: 50 }).default("general"),
  maxMembers: int("max_members"),
  isActive: boolean("is_active").default(true),
  apkDownloadUrl: varchar("apk_download_url", { length: 500 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
})

export type Team = typeof teams.$inferSelect
export type NewTeam = typeof teams.$inferInsert
