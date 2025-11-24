import { mysqlTable, int, varchar, text, mysqlEnum, datetime, json } from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers";
import { churches } from "@/modules/churches/db-schema/churches";

export const events = mysqlTable("events", {
  id,
  churchId: int("church_id").references(() => churches.id, {
    onUpdate: "cascade",
    onDelete: "set null"
  }),
  title: varchar("title", { length: 150 }).notNull(),
  description: text().notNull(),
  category: mysqlEnum("category", ["culto", "reunión", "retiro", "conferencia", "taller", "evento_especial", "otro"]),
  start: datetime("start").notNull(),
  end: datetime("end").notNull(),
  location: varchar("location", { length: 100 }).notNull(),
  expectedAttendees: int("expected_attendees"),
  status: varchar("status", { length: 100 }).notNull(),
  notificationRecipients: json("notification_recipients"),
  createdAt,
  updatedAt,
})

export type Events = typeof events.$inferSelect
export type NewEvent = typeof events.$inferInsert
