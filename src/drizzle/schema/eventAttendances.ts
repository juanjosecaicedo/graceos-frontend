import {mysqlTable, int, date} from "drizzle-orm/mysql-core"
import {id, createdAt, updatedAt} from "@/drizzle/schemaHelpers";
import {events} from "@/drizzle/schema/events";
import {members} from "@/drizzle/schema/members";

export const eventAttendances = mysqlTable("event_attendances", {
  id,
  eventId: int("event_id").references(() => events.id).notNull(),
  memberId: int("member_id").references(() => members.id, {
    onDelete: "cascade",
    onUpdate: "cascade"
  }).notNull(),
  date: date("date").notNull(),
  createdAt,
  updatedAt,
})

export type EventAttendances = typeof eventAttendances.$inferSelect
export type NewEventAttendance = typeof eventAttendances.$inferInsert
