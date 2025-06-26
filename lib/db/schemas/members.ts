import { mysqlTable, int, varchar, date, timestamp } from "drizzle-orm/mysql-core"

export const members = mysqlTable("members", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id").notNull(),
  firstName: varchar("first_name", { length: 100 }).notNull(),
  lastName: varchar("last_name", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  ministry: varchar("ministry", { length: 100 }),
  membershipDate: date("membership_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
})

export type Member = typeof members.$inferSelect
export type NewMember = typeof members.$inferInsert
