import {mysqlTable, int, varchar, text, timestamp, foreignKey} from "drizzle-orm/mysql-core"
import {id, createdAt, updatedAt} from "@/drizzle/schemaHelpers";
import {commercialUsers} from "@/modules/commercial-users/db-schema/commercialUsers";
import {responsibilities} from "@/modules/commercial-users/db-schema/responsibilities";

export const usersResponsibilities = mysqlTable("commercial_users_responsibilities", {
  id,
  commercialUserId: int("commercial_user_id").references(() => commercialUsers.id).notNull(),
  responsibilityId: int("responsibility_id")
    .references(() => responsibilities.id)
    .notNull(),
  createdAt,
  updatedAt,
}, (table) => ({
  usersResponsibilitiesFk: foreignKey({
    columns: [table.commercialUserId, table.responsibilityId],
    foreignColumns: [commercialUsers.id, responsibilities.id],
    name: "cu_responsibility_cu_id_fk"
  }).onUpdate("cascade").onDelete("cascade")
}))

export type UsersResponsibilities = typeof usersResponsibilities.$inferSelect
export type NewUsersResponsibility = typeof usersResponsibilities.$inferInsert
