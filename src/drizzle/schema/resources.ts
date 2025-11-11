import { mysqlTable, varchar, text, int, json, index } from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers"
import { relations } from "drizzle-orm"
import { churches } from "@/modules/churches/db-schema/churches"

export const resources = mysqlTable("resources", {
  id,
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  type: varchar("type", { length: 20 }).notNull(), // document | video | audio | image
  category: varchar("category", { length: 100 }).notNull(),
  authorName: varchar("author_name", { length: 255 }),
  // Optional FK to the uploader's church (owner). We keep it nullable to allow system resources.
  ownerChurchId: int("owner_church_id").references(() => churches.id, {
    onUpdate: "cascade",
    onDelete: "set null",
  }),
  fileUrl: varchar("file_url", { length: 1024 }),
  sizeBytes: int("size_bytes").default(0).notNull(),
  downloads: int("downloads").default(0).notNull(),
  // Store tags as JSON array of strings for flexibility
  tags: json("tags").$type<string[] | null>().default(null),
  createdAt,
  updatedAt,
}, (t) => ({
  idx_type: index("idx_resources_type").on(t.type),
  idx_category: index("idx_resources_category").on(t.category),
  idx_owner: index("idx_resources_owner").on(t.ownerChurchId),
}))

export const resourceVisibilities = mysqlTable("resource_visibilities", {
  resourceId: int("resource_id").notNull().references(() => resources.id, {
    onUpdate: "cascade",
    onDelete: "cascade",
  }),
  churchId: int("church_id").notNull().references(() => churches.id, {
    onUpdate: "cascade",
    onDelete: "cascade",
  }),
}, (t) => ({
  idx_resource: index("idx_rv_resource").on(t.resourceId),
  idx_church: index("idx_rv_church").on(t.churchId),
}))

export const resourcesRelations = relations(resources, ({ many }) => ({
  visibilities: many(resourceVisibilities),
}))

export const resourceVisibilitiesRelations = relations(resourceVisibilities, ({ one }) => ({
  resource: one(resources, {
    fields: [resourceVisibilities.resourceId],
    references: [resources.id],
  }),
  church: one(churches, {
    fields: [resourceVisibilities.churchId],
    references: [churches.id],
  })
}))

export type Resource = typeof resources.$inferSelect
export type NewResource = typeof resources.$inferInsert
export type ResourceVisibility = typeof resourceVisibilities.$inferSelect
export type NewResourceVisibility = typeof resourceVisibilities.$inferInsert
