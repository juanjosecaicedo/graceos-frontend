import {mysqlTable, varchar, text, date, int, json} from "drizzle-orm/mysql-core"
import {id, createdAt, updatedAt} from "@/drizzle/schemaHelpers";
import {mysqlEnum} from "drizzle-orm/mysql-core/columns/enum";
import {users} from "@/drizzle/schema/users";
import {churches} from "@/modules/churches/db-schema/churches";
import {files} from "@/modules/storage-manager/db-schema/files";

export const news = mysqlTable("news", {
  id,
  churchId: int("church_id").references(() => churches.id, {
    onUpdate: "cascade",
    onDelete: "set null"
  }),
  title: varchar("title", {length: 150}).notNull(),
  content: text("content").notNull(),
  category: varchar("category", {length: 100}).notNull(),
  visibility: mysqlEnum("visibility", ["publico", "privado", "solo_lideres"]),
  date: date("date").notNull(),
  notificationRecipients: json("notification_recipients"),
  fileId: int("file_id").references(() => files.id, {
    onDelete: "set null"
  }),
  createdBy: int("created_by").references(() => users.id).notNull(),
  createdAt,
  updatedAt,
})

export type News = typeof news.$inferSelect
export type NewNew = typeof news.$inferInsert
