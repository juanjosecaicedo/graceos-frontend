import { mysqlTable, int, varchar, text, timestamp, boolean } from "drizzle-orm/mysql-core"
import { id, color, createdAt, updatedAt } from "@/drizzle/schemaHelpers"
import { members } from "@/modules/members/db-schema/members"

export const appointments = mysqlTable("appointments", {
  id,
  title: varchar("title", { length: 150 }).notNull(),
  type: varchar("type", { length: 100 }).notNull(),
  person: varchar("person", { length: 100 }).notNull(),
  location: varchar("location", { length: 150 }).notNull(),
  priority: varchar("priority", { length: 20 }).notNull(), // alta, media, baja
  date: timestamp("date").notNull(),
  time: varchar("time", { length: 5 }).notNull(), // hh:mm
  notes: text("notes"),
  memberId: int("member_id").references(() => members.id, {
    onUpdate: "cascade",
    onDelete: "set null",
  }),
  pastorId: int("pastor_id").references(() => members.id, {
    onUpdate: "cascade",
    onDelete: "set null",
  }),
  status: varchar("status", { length: 20 }).default("programada"), // programada, completada, cancelada
  isRecurring: boolean("is_recurring").default(false),
  sendReminder: boolean("send_reminder").default(false),
  privacy: varchar("privacy", { length: 20 }).default("publica"), // publica o privada
  channel: varchar("channel", { length: 20 }).default("presencial"), // presencial u online
  meetingLink: varchar("meeting_link", { length: 255 }),
  reminderAt: timestamp("reminder_at"),
  color,
  createdAt,
  updatedAt,
})

export type Appointment = typeof appointments.$inferSelect
export type NewAppointment = typeof appointments.$inferInsert
