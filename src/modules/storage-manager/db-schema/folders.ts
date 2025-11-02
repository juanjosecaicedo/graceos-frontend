import {mysqlTable, varchar, int, foreignKey} from "drizzle-orm/mysql-core"
import {id, createdAt, updatedAt, color} from "@/drizzle/schemaHelpers";

export const folders = mysqlTable("folders", {
  id,
  name: varchar("name", {length: 150}).notNull(),
  parentId: int('parent_id'),
  color,
  createdAt,
  updatedAt,
}, (table) => ({
  parentFolderRef: foreignKey({
    columns: [table.parentId],
    foreignColumns: [table.id],
    name: "folders_parent_folder_id_fkey"
  }).onUpdate("cascade").onDelete("cascade")
}))

export type Folders = typeof folders.$inferSelect
export type NewFolder = typeof folders.$inferInsert
