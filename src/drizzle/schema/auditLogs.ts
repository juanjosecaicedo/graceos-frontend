import { mysqlTable, int, varchar, text, boolean, json } from "drizzle-orm/mysql-core";
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers";
import { users } from "@/drizzle/schema/users";
import {churches} from "@/modules/churches/db-schema/churches";

export const auditLogs = mysqlTable("audit_logs", {
  id,
  userId: int("user_id").references(() => users.id, {
    onUpdate: "cascade",
    onDelete: "set null",
  }),
  churchId: int("church_id").references(() => churches.id, {
    onUpdate: "cascade",
    onDelete: "set null"
  }),
  action: varchar("action", { length: 100 }).notNull(),
  entity: varchar("entity", { length: 100 }).notNull(),
  entityId: varchar("entity_id", { length: 100 }),
  description: text("description"),
  metadata: json("metadata"),
  ip: varchar("ip", { length: 45 }),
  userAgent: varchar("user_agent", { length: 255 }),
  success: boolean("success").notNull().default(true),
  createdAt,
  updatedAt,
});

export type AuditLog = typeof auditLogs.$inferSelect;
export type NewAuditLog = typeof auditLogs.$inferInsert;
