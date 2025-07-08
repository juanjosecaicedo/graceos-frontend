import {mysqlTable, varchar, text, boolean} from "drizzle-orm/mysql-core"
import {id, updatedAt, createdAt} from "@/drizzle/schemaHelpers";

export const notifications = mysqlTable("notifications", {
  id,
  title: varchar("title", {length: 100}).notNull(),
  message: text("message").notNull(),
  type: varchar("type", {length: 20}).notNull(),
  priority: varchar("priority", {length: 20}).notNull().default("normal"),
  recipients: varchar("recipients", {length: 100}).notNull(),
  sendNow: boolean("send_now").notNull().default(true),
  createdAt,
  updatedAt
})

export type Notification = typeof notifications.$inferSelect
export type NewNotification = typeof notifications.$inferInsert