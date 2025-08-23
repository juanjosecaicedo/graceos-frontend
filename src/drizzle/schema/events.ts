import {mysqlTable, int, varchar, text, mysqlEnum, date, time} from "drizzle-orm/mysql-core"
import {id, createdAt, updatedAt} from "@/drizzle/schemaHelpers";
import {churches} from "@/drizzle/schema/churches";

export const events = mysqlTable("events", {
  id,
  churchId: int("church_id").references(() => churches.id, {
    onUpdate: "cascade",
    onDelete: "set null"
  }),
  title: varchar("title", {length: 150}).notNull(),
  description: text().notNull(),
  category: mysqlEnum("category", ["culto", "reunión", "retiro", "conferencia", "taller", "evento_especial"]),
  date: date("date").notNull(),
  time: time("time").notNull(),
  location: varchar("location", {length: 100}).notNull(),
  expectedAttendees: int("expected_attendees"),
  status: varchar("status", {length: 100}).notNull(),
  createdAt,
  updatedAt,
})

export type Events = typeof events.$inferSelect
export type NewEvent = typeof events.$inferInsert
