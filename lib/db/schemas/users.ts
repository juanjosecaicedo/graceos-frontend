import { mysqlTable, int, varchar, timestamp, json } from "drizzle-orm/mysql-core"
import { relations } from "drizzle-orm"

export const users = mysqlTable("users", {
  id: int("id").primaryKey().autoincrement(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  password: varchar("password", { length: 255 }).notNull(),
  firstName: varchar("first_name", { length: 100 }),
  lastName: varchar("last_name", { length: 100 }),
  phone: varchar("phone", { length: 20 }),
  status: varchar("status", { length: 20 }).notNull().default("active"), // active, inactive, pending
  roleId: varchar("role_id", { length: 50 }).notNull().default("member"),
  additionalPermissions: json("additional_permissions").$type<string[]>().default([]),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
})

export const usersRelations = relations(users, ({ one, many }) => ({
  // Relación con roles (muchos usuarios pueden tener el mismo rol)
  role: one(roles, {
    fields: [users.roleId],
    references: [roles.id],
  }),
  // Relación con miembros (un usuario puede ser un miembro)
  member: one(members, {
    fields: [users.id],
    references: [members.userId],
  }),
  // Eventos organizados por este usuario
  organizedEvents: many(events),
  // Equipos liderados por este usuario
  ledTeams: many(teams),
}))

export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert

// Importaciones necesarias para las relaciones
import { roles } from "./roles"
import { members } from "./members"
import { events } from "./events"
import { teams } from "./teams"
