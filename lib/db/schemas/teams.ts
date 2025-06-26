import { pgTable, serial, varchar, text, timestamp, boolean, integer } from "drizzle-orm/pg-core"

export const teams = pgTable("teams", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  leaderId: integer("leader_id"),
  category: varchar("category", { length: 50 }).default("general"),
  maxMembers: integer("max_members"),
  isActive: boolean("is_active").default(true),
  apkDownloadUrl: varchar("apk_download_url", { length: 500 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
})

export type Team = typeof teams.$inferSelect
export type NewTeam = typeof teams.$inferInsert
