import { mysqlTable, int, varchar, date, timestamp } from "drizzle-orm/mysql-core"

export const attendance = mysqlTable("attendance", {
  id: int("id").primaryKey().autoincrement(),
  eventId: int("event_id").notNull(),
  memberId: int("member_id").notNull(),
  status: varchar("status", { length: 15 }).notNull().default("present"), // present | absent | late
  attendanceDate: date("attendance_date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
})

export type Attendance = typeof attendance.$inferSelect
export type NewAttendance = typeof attendance.$inferInsert
