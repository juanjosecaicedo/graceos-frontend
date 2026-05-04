import { mysqlTable, varchar, text, int, tinyint } from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers";
import { eventCollections } from "@/modules/event-collections/db-schema/event-collections"

export const eventCollectionMeta = mysqlTable("event_collection_meta", {
  id,
  eventCollectionId: int("event_collection_id").notNull().references(() => eventCollections.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 100 }).notNull(),
  value: text("value"),
  visible: tinyint("visible").default(1).notNull(),
  createdAt,
  updatedAt,
})

export type EventCollectionMeta = typeof eventCollectionMeta.$inferSelect
export type NewEventCollectionMeta = typeof eventCollectionMeta.$inferInsert
