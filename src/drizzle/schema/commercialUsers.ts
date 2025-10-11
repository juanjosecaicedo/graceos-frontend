import {mysqlTable, int, varchar, text, timestamp, mysqlEnum} from "drizzle-orm/mysql-core"
import {id, createdAt, updatedAt} from "@/drizzle/schemaHelpers";

export const commercialUsers = mysqlTable("commercial_users", {
  id,
  documentType: mysqlEnum("document_type", [
    "NIT",
    "Cédula de ciudadanía",
    "Cédula de extranjería",
    "Pasaporte",
    "Otro",
  ]).notNull(),
  document: varchar("document", {length: 150}).notNull(),
  name: varchar("name", {length: 150}).notNull(),
  commercialName: varchar("commercial_name", {length: 150}),
  phone: varchar("phone", {length: 150}),
  personType: mysqlEnum('person_type', ["Persona natural", "Persona jurídica"]),
  businessPartnerType: mysqlEnum('business_partner_type', ["Proveedor", "Cliente", "Proveedor y Cliente"]),
  sector: mysqlEnum('sector', ["Comercial", "Industrial", "Servicios", "Otro"]),
  ciiu: varchar("ciiu", {length: 150}),
  createdAt,
  updatedAt,
})

export type CommercialUsers = typeof commercialUsers.$inferSelect
export type NewCommercialUser = typeof commercialUsers.$inferInsert
