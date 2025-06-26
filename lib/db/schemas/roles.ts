import { mysqlTable, varchar, json, boolean, int, timestamp } from "drizzle-orm/mysql-core"
import { relations } from "drizzle-orm"

export const roles = mysqlTable("roles", {
  id: varchar("id", { length: 50 }).primaryKey(), // admin, pastor, member, etc.
  name: varchar("name", { length: 100 }).notNull(),
  description: varchar("description", { length: 255 }),
  permissions: json("permissions").$type<string[]>().notNull().default([]),
  color: varchar("color", { length: 7 }).notNull().default("#6b7280"), // Hex color
  isSystemRole: boolean("is_system_role").notNull().default(false),
  priority: int("priority").notNull().default(1),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
})

export const rolesRelations = relations(roles, ({ many }) => ({
  // Usuarios que tienen este rol
  users: many(users),
}))

export type Role = typeof roles.$inferSelect
export type NewRole = typeof roles.$inferInsert

// Importación necesaria para las relaciones
import { users } from "./users"
