import {mysqlTable, int, varchar, text} from "drizzle-orm/mysql-core"
import {id, updatedAt, createdAt} from "@/drizzle/schemaHelpers";
import {roles} from "@/drizzle/schema/roles";
import {relations} from "drizzle-orm";

export const users = mysqlTable("users", {
  id,
  email: varchar("email", {length: 255}).notNull().unique(),
  password: varchar("password", {length: 255}).notNull(),
  firstName: varchar("first_name", {length: 100}),
  lastName: varchar("last_name", {length: 100}),
  phone: varchar("phone", {length: 20}),
  status: varchar("status", {length: 20}).notNull().default("active"),
  roleId: int("role_id"),
  notes: text("notes"),
  createdAt,
  updatedAt
})

export const userRelations = relations(users, ({one}) => ({
  role: one(roles, {
    fields: [users.roleId],
    references: [roles.id],
  }),
}))

export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
