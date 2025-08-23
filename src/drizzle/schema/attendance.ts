import { mysqlTable, int, varchar, date, timestamp } from "drizzle-orm/mysql-core"
import { services } from "@/drizzle/schema/services"

export const attendance = mysqlTable("attendance", {
  id: int("id").primaryKey().autoincrement(),
  eventId: int("event_id"),
  serviceId: int("service_id").references(() => services.id, {
    onDelete: "set null",
    onUpdate: "cascade",
  }),
  memberId: int("member_id").notNull(),
  status: varchar("status", { length: 15 }).notNull().default("present"), // present | absent | late
  attendanceDate: date("attendance_date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
})

export type Attendance = typeof attendance.$inferSelect
export type NewAttendance = typeof attendance.$inferInsert
