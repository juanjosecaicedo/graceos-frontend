import {mysqlTable, varchar, text, boolean} from "drizzle-orm/mysql-core"
import {id, createdAt, updatedAt} from "@/drizzle/schemaHelpers";
import {relations} from "drizzle-orm";
import {users} from "@/drizzle/schema/users";
import {rolesPermissions} from "@/drizzle/schema/roles-permissions";

export const roles = mysqlTable("roles", {
  id,
  name: varchar("name", {length: 100}).unique().notNull(),
  color: varchar("color", {length: 20}).default("#3B82F6").notNull(),
  systemRole: boolean("system_role").default(false),
  createdAt,
  updatedAt,
})

export const roleRelations = relations(roles, ({one, many}) => ({
  users: many(users),
  permissions: many(rolesPermissions),
}))

export type Role = typeof roles.$inferSelect
export type NewRole = typeof roles.$inferInsert
