import { mysqlTable, serial, varchar, text, timestamp, int, date } from "drizzle-orm/mysql-core"

export const churches = mysqlTable("churches", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  type: varchar("type", { length: 50 }).notNull(), // 'iglesia_hija' | 'celula'
  address: text("address").notNull(),
  city: varchar("city", { length: 100 }).notNull(),
  state: varchar("state", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  email: varchar("email", { length: 255 }),
  foundationDate: date("foundation_date").notNull(),
  status: varchar("status", { length: 50 }).notNull().default("activa"), // 'activa' | 'en_desarrollo' | 'inactiva'
  memberCount: int("member_count").default(0),
  meetingDay: varchar("meeting_day", { length: 20 }).notNull(),
  meetingTime: varchar("meeting_time", { length: 10 }).notNull(),
  responsibleId: varchar("responsible_id", { length: 50 }).notNull(),
  assistantId: varchar("assistant_id", { length: 50 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
})

export const churchResponsibles = mysqlTable("church_responsibles", {
  id: serial("id").primaryKey(),
  firstName: varchar("first_name", { length: 100 }).notNull(),
  lastName: varchar("last_name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  phone: varchar("phone", { length: 20 }).notNull(),
  address: text("address").notNull(),
  birthDate: date("birth_date").notNull(),
  gender: varchar("gender", { length: 20 }).notNull(), // 'masculino' | 'femenino' | 'otro'
  maritalStatus: varchar("marital_status", { length: 20 }).notNull(), // 'soltero' | 'casado' | 'divorciado' | 'viudo'
  position: varchar("position", { length: 50 }).notNull(), // 'pastor' | 'lider' | 'asistente' | 'coordinador'
  ordainedDate: date("ordained_date"),
  experience: text("experience"),
  education: text("education"),
  skills: text("skills"),
  emergencyContact: text("emergency_contact").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("activo"), // 'activo' | 'inactivo' | 'licencia'
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
})

export type Church = typeof churches.$inferSelect
export type NewChurch = typeof churches.$inferInsert
export type ChurchResponsible = typeof churchResponsibles.$inferSelect
export type NewChurchResponsible = typeof churchResponsibles.$inferInsert
