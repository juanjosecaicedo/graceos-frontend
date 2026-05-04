import { mysqlTable, varchar, int, decimal, boolean, datetime, text } from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers";
import { events } from "@/modules/events/db-schema/events";
import { members } from "@/modules/members/db-schema/members";

export const eventCollections = mysqlTable("event_collections", {
  id,
  eventId: int("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  totalAmount: decimal("total_amount", { precision: 12, scale: 2 }).notNull(), 
  allowInstallments: boolean("allow_installments").default(false).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt,
  updatedAt,
})

export const eventCollectionPayments = mysqlTable("event_collection_payments", {
  id,
  eventCollectionId: int("event_collection_id").notNull().references(() => eventCollections.id, { onDelete: "cascade" }),
  memberId: int("member_id").references(() => members.id, { onDelete: "set null" }),
  personName: varchar("person_name", { length: 255 }),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  paymentDate: datetime("payment_date").notNull(),
  paymentMethod: varchar("payment_method", { length: 50 }).default("cash"), // cash, transfer, card
  status: varchar("status", { length: 50 }).default("completed"), // completed, pending, cancelled
  notes: text("notes"),
  createdAt,
  updatedAt,
})

export const eventCollectionItems = mysqlTable("event_collection_items", {
  id,
  eventCollectionId: int("event_collection_id").notNull().references(() => eventCollections.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  price: decimal("price", { precision: 12, scale: 2 }).notNull(),
  stock: int("stock").default(0),
  createdAt,
  updatedAt,
})

export const eventCollectionSales = mysqlTable("event_collection_sales", {
  id,
  eventCollectionId: int("event_collection_id").notNull().references(() => eventCollections.id, { onDelete: "cascade" }),
  itemId: int("item_id").notNull().references(() => eventCollectionItems.id, { onDelete: "cascade" }),
  memberId: int("member_id").references(() => members.id, { onDelete: "set null" }),
  personName: varchar("person_name", { length: 255 }),
  quantity: int("quantity").notNull().default(1),
  totalPrice: decimal("total_price", { precision: 12, scale: 2 }).notNull(),
  saleDate: datetime("sale_date").notNull(),
  createdAt,
  updatedAt,
})

export type EventCollection = typeof eventCollections.$inferSelect
export type NewEventCollection = typeof eventCollections.$inferInsert

export type EventCollectionPayment = typeof eventCollectionPayments.$inferSelect
export type NewEventCollectionPayment = typeof eventCollectionPayments.$inferInsert

export type EventCollectionItem = typeof eventCollectionItems.$inferSelect
export type NewEventCollectionItem = typeof eventCollectionItems.$inferInsert

export type EventCollectionSale = typeof eventCollectionSales.$inferSelect
export type NewEventCollectionSale = typeof eventCollectionSales.$inferInsert
