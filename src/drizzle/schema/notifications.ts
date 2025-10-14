import {mysqlTable, varchar, text, boolean, int, datetime, index} from "drizzle-orm/mysql-core"
import {id, updatedAt, createdAt} from "@/drizzle/schemaHelpers";
import {relations, sql} from "drizzle-orm";
import {users} from "@/drizzle/schema/users";

export const notifications = mysqlTable("notifications", {
  id,
  title: varchar("title", {length: 100}).notNull(),
  message: text("message").notNull(),
  type: varchar("type", {length: 20}).notNull(), // 'general', 'member', 'event', 'finance', 'meeting'
  priority: varchar("priority", {length: 20}).notNull().default("normal"), // 'baja', 'normal', 'alta', 'urgente'
  recipients: varchar("recipients", {length: 100}).notNull(), // 'todos', 'lideres', 'administradores', 'team_1', etc.
  sendNow: boolean("send_now").notNull().default(true),
  status: varchar("status", {length: 20}).default("draft"), // 'draft', 'sent', 'failed', 'scheduled'
  sentAt: datetime("sent_at"),
  recipientCount: int("recipient_count").default(0),
  createdBy: int("created_by").references(() => users.id, {
    onUpdate: "cascade",
    onDelete: "set null"
  }),
  updatedBy: int("updated_by").references(() => users.id, {
    onUpdate: "cascade",
    onDelete: "set null"
  }),
  createdAt,
  updatedAt
}, (table) => ({
  // Índices para mejorar performance
  typeIdx: index("notifications_type_idx").on(table.type),
  priorityIdx: index("notifications_priority_idx").on(table.priority),
  statusIdx: index("notifications_status_idx").on(table.status),
  recipientsIdx: index("notifications_recipients_idx").on(table.recipients),
  createdByIdx: index("notifications_created_by_idx").on(table.createdBy),
  sentAtIdx: index("notifications_sent_at_idx").on(table.sentAt),
  createdAtIdx: index("notifications_created_at_idx").on(table.createdAt)
}))

// Relaciones
export const notificationRelations = relations(notifications, ({one}) => ({
  createdByUser: one(users, {
    fields: [notifications.createdBy],
    references: [users.id],
    relationName: "notificationCreatedBy"
  }),
  updatedByUser: one(users, {
    fields: [notifications.updatedBy],
    references: [users.id],
    relationName: "notificationUpdatedBy"
  })
}))

// Tipos TypeScript
export type Notification = typeof notifications.$inferSelect
export type NewNotification = typeof notifications.$inferInsert

// Tabla opcional para tracking de lectura (si quieres implementar esto después)
export const notificationReads = mysqlTable("notification_reads", {
  id,
  notificationId: int("notification_id").notNull().references(() => notifications.id, {
    onUpdate: "cascade",
    onDelete: "cascade"
  }),
  userId: int("user_id").notNull().references(() => users.id, {
    onUpdate: "cascade",
    onDelete: "cascade"
  }),
  readAt: datetime("read_at").notNull().default(sql.raw("CURRENT_TIMESTAMP")),
  createdAt,
  updatedAt
}, (table) => ({
  // Índice único para evitar duplicados
  uniqueNotificationUser: index("unique_notification_user").on(table.notificationId, table.userId),
  notificationIdx: index("notification_reads_notification_idx").on(table.notificationId),
  userIdx: index("notification_reads_user_idx").on(table.userId)
}))

export const notificationReadRelations = relations(notificationReads, ({one}) => ({
  notification: one(notifications, {
    fields: [notificationReads.notificationId],
    references: [notifications.id]
  }),
  user: one(users, {
    fields: [notificationReads.userId],
    references: [users.id]
  })
}))

export type NotificationRead = typeof notificationReads.$inferSelect
export type NewNotificationRead = typeof notificationReads.$inferInsert