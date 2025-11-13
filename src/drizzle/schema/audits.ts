// src/drizzle/schema/audits.ts
import {
  mysqlTable,
  int,
  varchar,
  text,
  boolean,
  timestamp,
  date,
  uniqueIndex,
  mysqlEnum,
} from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers"
import { relations } from "drizzle-orm"
import { members } from "../../modules/members/db-schema/members"
import { teams } from "./teams"
import { users } from "./users"

export const auditCategories = mysqlTable("audit_categories", {
  id,
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  isActive: boolean("is_active").default(true),
  createdAt,
  updatedAt
})

export const memberAudits = mysqlTable("member_audits", {
  id,
  memberId: int("member_id").notNull(),
  teamId: int("team_id").notNull(),
  leaderId: int("leader_id").notNull(), // Usuario que evalúa
  categoryId: int("category_id").notNull(),
  quarter: int("quarter").notNull(), // 1, 2, 3, 4
  year: int("year").notNull(),

  // Evaluación
  score: int("score"), // 1-5
  scoreLabel: mysqlEnum("score_label", ["Malo", "Regular", "Bueno", "Muy bueno", "Excelente"]),
  comments: text("comments"),

  // Metadatos
  status: mysqlEnum("status", ["pendiente", "completada", "vencida"]).default("pendiente"),
  completedAt: timestamp("completed_at"),
  dueDate: timestamp("due_date").notNull(),
  createdAt,
  updatedAt
}, (table) => ({
  unique_member_team_category_period: uniqueIndex('unique_audit_period')
    .on(table.memberId, table.teamId, table.categoryId, table.quarter, table.year)
}))

export const auditSchedules = mysqlTable("audit_schedules", {
  id,
  quarter: int("quarter").notNull(), // 1, 2, 3, 4
  year: int("year").notNull(),
  startDate: date("start_date").notNull(),
  dueDate: date("due_date").notNull(),
  notificationSent: boolean("notification_sent").default(false),
  status: mysqlEnum("status", ["programada", "activa", "completada", "vencida"]).default("programada"),
  createdAt,
  updatedAt
}, (table) => ({
  unique_quarter_year: uniqueIndex('unique_quarter_year')
    .on(table.quarter, table.year)
}))

// Relaciones
export const auditCategoriesRelations = relations(auditCategories, ({ many }) => ({
  memberAudits: many(memberAudits),
}))

export const memberAuditsRelations = relations(memberAudits, ({ one }) => ({
  member: one(members, {
    fields: [memberAudits.memberId],
    references: [members.id],
  }),
  team: one(teams, {
    fields: [memberAudits.teamId],
    references: [teams.id],
  }),
  leader: one(users, {
    fields: [memberAudits.leaderId],
    references: [users.id],
  }),
  category: one(auditCategories, {
    fields: [memberAudits.categoryId],
    references: [auditCategories.id],
  }),
}))

export const auditSchedulesRelations = relations(auditSchedules, ({ many }) => ({
  // Relaciones adicionales si es necesario
}))

export type AuditCategory = typeof auditCategories.$inferSelect
export type NewAuditCategory = typeof auditCategories.$inferInsert

export type MemberAudit = typeof memberAudits.$inferSelect
export type NewMemberAudit = typeof memberAudits.$inferInsert

export type AuditSchedule = typeof auditSchedules.$inferSelect
export type NewAuditSchedule = typeof auditSchedules.$inferInsert