import { mysqlTable, int, varchar, text, datetime, timestamp } from "drizzle-orm/mysql-core"

export const events = mysqlTable("events", {
  id: int("id").primaryKey().autoincrement(),
  title: varchar("title", { length: 150 }).notNull(),
  description: text("description"),
  type: varchar("type", { length: 50 }).notNull().default("service"),
  startDate: datetime("start_date").notNull(),
  endDate: datetime("end_date"),
  capacity: int("capacity"),
  organizerId: int("organizer_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
})

export type Event = typeof events.$inferSelect
export type NewEvent = typeof events.$inferInsert
