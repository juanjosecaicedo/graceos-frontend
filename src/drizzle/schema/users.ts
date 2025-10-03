import {mysqlTable, int, varchar, text, boolean} from "drizzle-orm/mysql-core"
import {id, updatedAt, createdAt, color} from "@/drizzle/schemaHelpers";
import {roles} from "@/drizzle/schema/roles";
import {relations} from "drizzle-orm";
import {churches} from "@/drizzle/schema/churches";
import {userChurches} from "@/drizzle/schema/userChurches";

export const users = mysqlTable("users", {
  id,
  email: varchar("email", {length: 255}).notNull().unique(),
  /*churchId: int("church_id").references(() => churches.id, {
    onUpdate: "cascade",
    onDelete: "set null"
  }),*/
  firstName: varchar("first_name", {length: 100}),
  lastName: varchar("last_name", {length: 100}),
  phone: varchar("phone", {length: 20}),
  status: varchar("status", {length: 20}).notNull().default("activo"),
  avatar: text("avatar"),
  color,
  roleId: int("role_id").references(() => roles.id, {
    onUpdate: "cascade",
  }).notNull(),
  notes: text("notes"),
  password: varchar("password", {length: 255}).notNull(),
  requestNewPassword: boolean("request_new_password").default(false),
  isGlobal: boolean("is_global").default(false),
  createdAt,
  updatedAt
}/*, (table) => [
  foreignKey({
    name: "users_role_id_roles_id_fk",
    columns: [table.roleId],
    foreignColumns: [roles.id],
  }).onDelete("cascade")
    .onUpdate("cascade"),
]*/)

export const userRelations = relations(users, ({one, many}) => ({
  role: one(roles, {
    fields: [users.roleId],
    references: [roles.id],
  }),
  churchLinks: many(userChurches),
}))

export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
