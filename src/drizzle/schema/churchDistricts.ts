import {mysqlTable, int, uniqueIndex} from "drizzle-orm/mysql-core"
import {id, createdAt, updatedAt} from "@/drizzle/schemaHelpers";
import {districts} from "@/drizzle/schema/districts";
import {churches} from "@/modules/churches/db-schema/churches";

export const churchDistricts = mysqlTable("church_districts", {
  id,
  districtId: int('district_id').notNull().references(() => districts.id, {onDelete: 'cascade'}),
  churchId: int('church_id').notNull().references(() => churches.id, {onDelete: 'cascade'}),
  createdAt,
  updatedAt,
}, (table) => ({
  uniqueDistrictChurch: uniqueIndex('unique_district_church_idx').on(table.districtId, table.churchId)
}))

export type ChurchDistricts = typeof churchDistricts.$inferSelect
export type NewChurchDistrict = typeof churchDistricts.$inferInsert
