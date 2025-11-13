import {mysqlTable, int, varchar, text, float, date} from "drizzle-orm/mysql-core"
import {id, createdAt, updatedAt} from "@/drizzle/schemaHelpers";
import {mysqlEnum} from "drizzle-orm/mysql-core/columns/enum";
import {members} from "@/modules/members/db-schema/members";
import {churches} from "@/modules/churches/db-schema/churches";

export const inventory = mysqlTable("inventory", {
  id,
  churchId: int("church_id").references(() => churches.id, {
    onUpdate: "cascade",
    onDelete: "set null"
  }),
  name: varchar("name", {length: 150}).notNull(),
  description: text("description"),
  code: varchar("code", {length: 100})
    .unique()
    .notNull(),
  category: varchar("category", {length: 100}).notNull(),
  condition: mysqlEnum("condition", ["nuevo", "bueno", "usado", "reparado", "dañado", "fuera_servicio"]),
  location: varchar("location", {length: 100}).notNull(),
  quantity: int("quantity").default(1).notNull(),
  acquisitionValue: float("acquisition_value").notNull(),
  acquisitionDate: date("acquisition_date").notNull(),
  responsibleId: int("responsible_id").references(() => members.id, {
    onUpdate: "cascade",
    onDelete: "set null"
  }),
  notes: text("notes"),
  createdAt,
  updatedAt,
})

export type Inventory = typeof inventory.$inferSelect
export type NewInventory = typeof inventory.$inferInsert
