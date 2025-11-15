import {mysqlTable, int, varchar, text, timestamp, foreignKey} from "drizzle-orm/mysql-core"
import {id, createdAt, updatedAt} from "@/drizzle/schemaHelpers";
import {commercialUsers} from "@/modules/commercial-users/db-schema/commercialUsers";

export const commercialUsersContactInformation = mysqlTable("commercial_users_contact_information", {
  id,
  commercialUserId: int("commercial_user_id")
    .unique()
    .notNull(),
  address: varchar("address", {length: 150}).notNull(),
  city: varchar("city", {length: 150}).notNull(),
  state: varchar("state", {length: 150}).notNull(),
  country: varchar("country", {length: 150}).notNull(),
  zipCode: varchar("zip_code", {length: 150}),
  phone: varchar("phone", {length: 150}).notNull(),
  phone2: varchar("phone2", {length: 150}),
  email: varchar("email", {length: 150}).notNull(),
  createdAt,
  updatedAt
}, (table) => ({
  commercialUserFk: foreignKey({
    columns: [table.commercialUserId],
    foreignColumns: [commercialUsers.id],
    name: "cu_contact_cu_id_fk"
  }).onUpdate("cascade").onDelete("cascade")
}))

export type CommercialUsersContactInformation = typeof commercialUsersContactInformation.$inferSelect
export type NewCommercialUsersContactInformation = typeof commercialUsersContactInformation.$inferInsert
