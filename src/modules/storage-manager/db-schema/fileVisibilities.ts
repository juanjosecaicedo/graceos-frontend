import {mysqlTable, int} from "drizzle-orm/mysql-core";
import {id, createdAt, updatedAt} from "@/drizzle/schemaHelpers";
import {files} from "@/modules/storage-manager/db-schema/files";
import {churches} from "@/modules/churches/db-schema/churches";

export const fileVisibilities = mysqlTable("file_visibilities", {
  id,
  fileId: int("file_id").notNull().references(() => files.id, {onDelete: 'cascade'}),
  churchId: int("church_id").notNull().references(() => churches.id, {
    onDelete: "cascade",
  }),
  createdAt,
  updatedAt,
})

export type FileVisibilities = typeof fileVisibilities.$inferSelect
export type NewFileVisibility = typeof fileVisibilities.$inferInsert