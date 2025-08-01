import {mysqlTable, varchar, text, date, int} from "drizzle-orm/mysql-core"
import {id, createdAt, updatedAt} from "@/drizzle/schemaHelpers";
import {mysqlEnum} from "drizzle-orm/mysql-core/columns/enum";
import {members} from "@/drizzle/schema/members";

export const news = mysqlTable("news", {
  id,
  title: varchar("title", {length: 150}).notNull(),
  content: text("content").notNull(),
  category: varchar("category", {length: 100}).notNull(),
  visibility: mysqlEnum("visibility", ["publico", "privado", "solo_lideres"]),
  date: date("date").notNull(),
  createdBy: int("created_by").references(() => members.id).notNull(),
  createdAt,
  updatedAt,
})

export type News = typeof news.$inferSelect
export type NewNew = typeof news.$inferInsert
