import { mysqlTable, varchar, int, boolean, uniqueIndex } from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers";
import { relations } from "drizzle-orm";
import { roles } from "@/drizzle/schema/roles";

export const rolesPermissions = mysqlTable("roles_permissions", {
  id,
  roleId: int("role_id")
    .references(() => roles.id, {
      onUpdate: "cascade",
      onDelete: "cascade"
    }),
  permission: varchar("permission", { length: 100 }).notNull(),
  allowed: boolean("allowed").notNull().default(false),
  createdAt,
  updatedAt
}, (table) => ({
  // Unique constraint to prevent duplicate role-permission combinations
  uniqueRolePermission: uniqueIndex("unique_role_permission").on(table.roleId, table.permission)
}))

export const rolePermissionsRelations = relations(rolesPermissions, ({ one }) => ({
  role: one(roles, {
    fields: [rolesPermissions.roleId],
    references: [roles.id],
  }),
}))

export type RolePermission = typeof rolesPermissions.$inferSelect
export type NewRolePermission = typeof rolesPermissions.$inferInsert
