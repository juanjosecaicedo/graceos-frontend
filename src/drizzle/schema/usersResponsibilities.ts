import {mysqlTable, int, varchar, text, timestamp} from "drizzle-orm/mysql-core"
import {id, createdAt, updatedAt} from "@/drizzle/schemaHelpers";
import {commercialUsers} from "@/drizzle/schema/commercialUsers";
import {responsibilities} from "@/drizzle/schema/responsibilities";

export const usersResponsibilities = mysqlTable("commercial_users_responsibilities", {
  id,
  commercialUserId: int("commercial_user_id").references(() => commercialUsers.id).notNull(),
  responsibilityId: int("responsibility_id")
    .references(() => responsibilities.id)
    .notNull(),
  createdAt,
  updatedAt,
})

export type UsersResponsibilities = typeof usersResponsibilities.$inferSelect
export type NewUsersResponsibility = typeof usersResponsibilities.$inferInsert
