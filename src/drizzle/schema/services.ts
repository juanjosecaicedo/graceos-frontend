import {mysqlTable, int, varchar, text, time, unique} from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers";
import {churches} from "@/modules/churches/db-schema/churches";

export const services = mysqlTable("services", {
  id,
  churchId: int("church_id").references(() => churches.id, {
    onUpdate: "cascade",
    onDelete: "set null"
  }),
  name: varchar("name", { length: 150 }).notNull(),
  day: int().notNull(),
  time: time("time").notNull(),
  description: text("description"),
  expectedAttendees: int("expected_attendees"),
  createdAt,
  updatedAt,
}, (table) => ({
  // Restricción única compuesta para evitar duplicados
  uniqueService: unique("unique_service").on(table.name, table.time, table.day, table.churchId)
}))

export type Services = typeof services.$inferSelect
export type NewService = typeof services.$inferInsert
