import { mysqlTable, int, varchar, text, date, timestamp } from "drizzle-orm/mysql-core"

export const volunteers = mysqlTable("volunteers", {
  id: int("id").primaryKey().autoincrement(),
  title: varchar("title", { length: 150 }).notNull(),
  description: text("description"),
  coordinatorId: int("coordinator_id"),
  status: varchar("status", { length: 20 }).notNull().default("open"), // open | closed
  startDate: date("start_date"),
  endDate: date("end_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
})

export const volunteerOpportunities = volunteers // alias requerido

export type Volunteer = typeof volunteers.$inferSelect
export type NewVolunteer = typeof volunteers.$inferInsert
