import {mysqlTable, int, varchar, text, timestamp, boolean, foreignKey} from "drizzle-orm/mysql-core"
import {id, color, createdAt, updatedAt} from "@/drizzle/schemaHelpers";
import {members} from "@/modules/members/db-schema/members";

export const pastoralAgenda = mysqlTable("pastoral_agenda", {
  id,
  title: varchar("title", {length: 150}).notNull(),
  type: varchar("type", {length: 100}).notNull(),
  person: varchar("person", {length: 100}).notNull(),
  location: varchar("location", {length: 150}).notNull(),
  priority: varchar("priority", {length: 20}).notNull(), // Alta, Media, Baja
  date: timestamp("date").notNull(),
  time: varchar("time", {length: 5}).notNull(), // hh:mm
  notes: text("notes"),
  pastorId: int("pastor_id").references(() => members.id, {
    onUpdate: "cascade",
    onDelete: "set null"
  }),
  status: varchar("status", {length: 20}).default("programada"), // Programada, Completada, Cancelada
  isRecurring: boolean("is_recurring").default(false),
  sendReminder: boolean("send_reminder").default(false),
  privacy: varchar("privacy", {length: 20}).default("publica"), // Pública o Privada
  color,
  createdAt,
  updatedAt,
})

export type PastoralAgenda = typeof pastoralAgenda.$inferSelect
export type NewPastoralAgenda = typeof pastoralAgenda.$inferInsert
