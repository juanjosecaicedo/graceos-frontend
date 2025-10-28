import {mysqlTable, varchar, text, mysqlEnum} from "drizzle-orm/mysql-core"
import {id, createdAt, updatedAt} from "@/drizzle/schemaHelpers";

export const communicationTemplates = mysqlTable("communication_templates", {
  id,
  name: varchar("name", {length: 150}).notNull(),
  type: mysqlEnum('type', ['email', 'whatsapp']),
  subject: varchar("subject", {length: 150}),
  content: text("content"),
  entityType: varchar("entity_type", {length: 150}),
  locale: varchar("locale", {length: 10}).default("es").notNull(),
  createdAt,
  updatedAt,
})

export type CommunicationTemplate = typeof communicationTemplates.$inferSelect
export type NewCommunicationTemplate = typeof communicationTemplates.$inferInsert
