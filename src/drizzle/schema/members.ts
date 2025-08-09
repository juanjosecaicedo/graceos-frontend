import {mysqlTable, varchar, date, text, boolean, decimal, mysqlEnum, int} from "drizzle-orm/mysql-core"
import {id, color, updatedAt, createdAt} from "@/drizzle/schemaHelpers"
import {relations} from "drizzle-orm";
import {memberTeams} from "@/drizzle/schema/teams";
import {roles} from "@/drizzle/schema/roles";

export const members = mysqlTable("members", {
  id,
  // Información personal
  firstName: varchar("first_name", {length: 100}).notNull(),
  lastName: varchar("last_name", {length: 100}).notNull(),
  documentType: mysqlEnum("document_type", ["cedula", "pasaporte", "cedula_extranjeria", "tarjeta_identidad", "otro"]), // cedula, pasaporte, cedula_extranjeria, etc.
  documentNumber: varchar("document_number", {length: 50}),
  email: varchar("email", {length: 255}).unique(),
  phone: varchar("phone", {length: 20}),
  address: text("address"),
  birthDate: date("birth_date"),
  gender: mysqlEnum("gender", ["masculino", "femenino", "otro"]), // masculino, femenino, otro
  maritalStatus: mysqlEnum("marital_status", ["soltero", "casado", "divorciado", "viudo"]), // soltero, casado, divorciado, viudo

  // Información ministerial
  membershipDate: date("membership_date").notNull(),
  baptized: boolean("baptized").default(false),
  baptismDate: date("baptism_date"),
  spiritualLevel: varchar("spiritual_level", {length: 50}).notNull(), // new_believer, growing, mature, leader
  isPastor: boolean("is_pastor").default(false),

  // Información laboral/empleado
  isEmployee: boolean("is_employee").default(false),
  employeeId: varchar("employee_id", {length: 50}),
  position: varchar("position", {length: 100}),
  department: varchar("department", {length: 100}),
  hireDate: date("hire_date"),
  salary: decimal("salary", {precision: 10, scale: 2}),
  employmentStatus: mysqlEnum("employment_status", ["activo", "inactivo", "terminado", "en_licencia"]), // active, inactive, terminated, on_leave

  // Habilidades y disponibilidad
  skills: text("skills"),
  availability: text("availability"),
  emergencyContact: text("emergency_contact"),

  // Estado y notas
  status: mysqlEnum("status", ["activo", "inactivo", "transferido"]).default("activo"), // active, inactive, transferred
  notes: text("notes"),


  roleId: int("role_id").references(() => roles.id, {
    onUpdate: "cascade",
    onDelete: "set null"
  }),

  //Login
  password: varchar("password", {length: 255}),
  requestNewPassword: boolean("request_new_password").default(false),

  // Metadatos
  color,
  createdAt,
  updatedAt
})


export const memberRelations = relations(members, ({many}) => ({
  teams: many(memberTeams)
}))

export type Member = typeof members.$inferSelect
export type NewMember = typeof members.$inferInsert