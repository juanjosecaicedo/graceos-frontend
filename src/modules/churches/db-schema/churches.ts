import { mysqlTable, varchar, text, int, date, foreignKey } from "drizzle-orm/mysql-core"
import { members } from "@/modules/members/db-schema/members";
import { id, color, createdAt, updatedAt } from "@/drizzle/schemaHelpers";
import { relations } from "drizzle-orm";
import { userChurches } from "@/drizzle/schema/userChurches";
import { districts } from "@/drizzle/schema";

export const churches = mysqlTable("churches", {
  id,
  parentChurchId: int("parent_church_id"),
  name: varchar("name", { length: 255 }).notNull(),
  type: varchar("type", { length: 50 }).notNull(), // 'iglesia_hija' | 'celula'
  address: text("address").notNull(),
  city: varchar("city", { length: 100 }).notNull(),
  state: varchar("state", { length: 100 }),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 255 }),
  foundationDate: date("foundation_date").notNull(),
  status: varchar("status", { length: 50 }).notNull().default("activa"), // 'activa' | 'en_desarrollo' | 'inactiva'
  responsibleId: int("responsible_id").references(() => members.id, {
    onUpdate: "cascade",
    onDelete: "set null",
  }),
  assistantId: int("assistant_id").references(() => members.id, {
    onUpdate: "cascade",
    onDelete: "set null",
  }),
  notes: text("notes"),
  color,
  districtId: int("district_id").references(() => districts.id, {
    onUpdate: "cascade",
    onDelete: "set null",
  }),

  createdAt,
  updatedAt,
}, (table) => ({
  // Definir la foreign key aquí
  parentChurchRef: foreignKey({
    columns: [table.parentChurchId],
    foreignColumns: [table.id],
    name: "churches_parent_church_id_fkey"
  }).onUpdate("cascade").onDelete("set null")
}))

export const churchesRelations = relations(churches, ({ one, many }) => ({
  // Iglesia padre
  parentChurch: one(churches, {
    fields: [churches.parentChurchId],
    references: [churches.id],
    relationName: "parentChild"
  }),

  // Iglesias hijas
  childChurches: many(churches, {
    relationName: "parentChild"
  }),

  // Miembro responsable
  responsible: one(members, {
    fields: [churches.responsibleId],
    references: [members.id],
    relationName: "responsible"
  }),

  // Miembro asistente
  assistant: one(members, {
    fields: [churches.assistantId],
    references: [members.id],
    relationName: "assistant"
  }),

  // Usuarios asignados a esta iglesia (through user_churches)
  userLinks: many(userChurches),
}));


export type Church = typeof churches.$inferSelect
export type NewChurch = typeof churches.$inferInsert
