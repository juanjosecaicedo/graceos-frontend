import { mysqlTable, int, varchar, text, timestamp } from "drizzle-orm/mysql-core"

export const teams = mysqlTable("teams", {
  id: int("id").primaryKey().autoincrement(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  leaderId: int("leader_id"),
  apkDownloadUrl: varchar("apk_download_url", { length: 500 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
})

export type Team = typeof teams.$inferSelect
export type NewTeam = typeof teams.$inferInsert
