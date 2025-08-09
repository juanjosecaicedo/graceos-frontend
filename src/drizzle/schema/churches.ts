import {mysqlTable, varchar, text, int, date} from "drizzle-orm/mysql-core"
import {members} from "@/drizzle/schema/members";
import {id, createdAt, updatedAt} from "@/drizzle/schemaHelpers";

export const churches = mysqlTable("churches", {
  id,
  name: varchar("name", {length: 255}).notNull(),
  type: varchar("type", {length: 50}).notNull(), // 'iglesia_hija' | 'celula'
  address: text("address").notNull(),
  city: varchar("city", {length: 100}).notNull(),
  state: varchar("state", {length: 100}).notNull(),
  phone: varchar("phone", {length: 20}),
  email: varchar("email", {length: 255}),
  foundationDate: date("foundation_date").notNull(),
  status: varchar("status", {length: 50}).notNull().default("activa"), // 'activa' | 'en_desarrollo' | 'inactiva'
  memberCount: int("member_count").default(0),
  responsibleId: int("responsible_id").references(() => members.id, {
    onUpdate: "cascade",
    onDelete: "set null",
  }),
  assistantId: int("assistant_id").references(() => members.id),
  notes: text("notes"),
  createdAt,
  updatedAt,
})


export type Church = typeof churches.$inferSelect
export type NewChurch = typeof churches.$inferInsert
