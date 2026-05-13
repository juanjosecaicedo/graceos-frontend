import { mysqlTable, varchar, text, json } from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers";

export const qRs = mysqlTable("qr_codes", {
  id,
  name: varchar("name", { length: 150 }).notNull(),
  content: text("content"),
  qrCode: text("qr_code"),
  settings: json("settings"),
  type: varchar("type", { length: 100 }).notNull(),
  createdAt,
  updatedAt,
})

export type QRs = typeof qRs.$inferSelect
export type NewQR = typeof qRs.$inferInsert
