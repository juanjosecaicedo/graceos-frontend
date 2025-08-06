import {mysqlTable, int, varchar, text, timestamp, boolean} from "drizzle-orm/mysql-core"
import {id, createdAt, updatedAt} from "@/drizzle/schemaHelpers";
import {members} from "@/drizzle/schema/members";

export const pastoralAgenda = mysqlTable("pastoral_agenda", {
  id,
  title: varchar("name", {length: 150}).notNull(),
  type: varchar("type", {length: 100}).notNull(),
  person: varchar("person", {length: 100}).notNull(),
  location: varchar("location", {length: 150}).notNull(),
  priority: varchar("priority", {length: 20}).notNull(), // Alta, Media, Baja
  date: timestamp("date").notNull(),
  time: varchar("time", {length: 5}).notNull(), // hh:mm
  notes: text("notes"),
  status: varchar("status", {length: 20}).default("Programada"), // Programada, Completada, Cancelada
  pastorId: int("pastor_id").references(() => members.id), // assuming there's a users table
  isRecurring: boolean("is_recurring").default(false),
  sendReminder: boolean("send_reminder").default(false),
  privacy: varchar("privacy", {length: 20}).default("Privada"), // Pública o Privada
  color: varchar("color", {length: 10}).default("#2D9CDB"),
  createdAt,
  updatedAt,
})

export type PastoralAgenda = typeof pastoralAgenda.$inferSelect
export type NewPastoralAgenda = typeof pastoralAgenda.$inferInsert
