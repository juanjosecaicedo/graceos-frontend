import { mysqlTable, int, varchar, date, timestamp, text, boolean, decimal } from "drizzle-orm/mysql-core"

export const members = mysqlTable("members", {
  id: int("id").primaryKey().autoincrement(),
  // Información personal
  firstName: varchar("first_name", { length: 100 }).notNull(),
  lastName: varchar("last_name", { length: 100 }).notNull(),
  documentType: varchar("document_type", { length: 20 }), // cedula, pasaporte, cedula_extranjeria, etc.
  documentNumber: varchar("document_number", { length: 50 }),
  email: varchar("email", { length: 255 }).unique(),
  phone: varchar("phone", { length: 20 }),
  address: text("address"),
  birthDate: date("birth_date"),
  gender: varchar("gender", { length: 20 }), // masculino, femenino, otro
  maritalStatus: varchar("marital_status", { length: 20 }), // soltero, casado, divorciado, viudo

  // Información ministerial
  membershipDate: date("membership_date").notNull(),
  baptized: boolean("baptized").default(false),
  baptismDate: date("baptism_date"),
  spiritualLevel: varchar("spiritual_level", { length: 50 }).notNull(), // new_believer, growing, mature, leader

  // Información laboral/empleado
  isEmployee: boolean("is_employee").default(false),
  employeeId: varchar("employee_id", { length: 50 }),
  position: varchar("position", { length: 100 }),
  department: varchar("department", { length: 100 }),
  hireDate: date("hire_date"),
  salary: decimal("salary", { precision: 10, scale: 2 }),
  employmentStatus: varchar("employment_status", { length: 50 }), // active, inactive, terminated, on_leave

  // Habilidades y disponibilidad
  skills: text("skills"),
  availability: text("availability"),
  emergencyContact: text("emergency_contact"),

  // Estado y notas
  status: varchar("status", { length: 20 }).default("active"), // active, inactive, transferred
  notes: text("notes"),

  // Metadatos
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
})

// Tabla para el historial de equipos de cada miembro
export const memberTeamHistory = mysqlTable("member_team_history", {
  id: int("id").primaryKey().autoincrement(),
  memberId: int("member_id").notNull(),
  teamId: int("team_id").notNull(),
  role: varchar("role", { length: 100 }), // member, leader, assistant, coordinator
  joinDate: date("join_date").notNull(),
  leaveDate: date("leave_date"),
  isActive: boolean("is_active").default(true),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
})

// Tabla para ministerios específicos de cada miembro
export const memberMinistries = mysqlTable("member_ministries", {
  id: int("id").primaryKey().autoincrement(),
  memberId: int("member_id").notNull(),
  ministryName: varchar("ministry_name", { length: 100 }).notNull(),
  role: varchar("role", { length: 100 }),
  startDate: date("start_date").notNull(),
  endDate: date("end_date"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
})

export type Member = typeof members.$inferSelect
export type NewMember = typeof members.$inferInsert
export type MemberTeamHistory = typeof memberTeamHistory.$inferSelect
export type NewMemberTeamHistory = typeof memberTeamHistory.$inferInsert
export type MemberMinistry = typeof memberMinistries.$inferSelect
export type NewMemberMinistry = typeof memberMinistries.$inferInsert
