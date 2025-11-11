import {int, varchar, text, mysqlTable} from "drizzle-orm/mysql-core"
import {id, createdAt, updatedAt} from "@/drizzle/schemaHelpers";
import {churches} from "@/modules/churches/db-schema/churches";
import {folders} from "@/modules/storage-manager/db-schema/folders";

export const files = mysqlTable("files", {
  id,
  name: varchar('name', {length: 255}).notNull(),
  originalName: varchar('original_name', {length: 255}),
  url: text('url').notNull(),
  fileType: varchar('file_type', {length: 100}),
  fileExtension: varchar('file_extension', {length: 10}).notNull(),
  size: int('size').notNull(),
  folderId: int('folder_id').notNull().references(() => folders.id, {onDelete: 'cascade'}),
  ownerChurchId: int("owner_church_id").references(() => churches.id, {
    onUpdate: "cascade",
    onDelete: "set null",
  }),
  createdAt,
  updatedAt,
})

export type Files = typeof files.$inferSelect
export type NewFile = typeof files.$inferInsert