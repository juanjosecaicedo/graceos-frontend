import { mysqlTable, int } from "drizzle-orm/mysql-core";
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers";
import { users } from "@/drizzle/schema/users";
import { churches } from "@/modules/churches/db-schema/churches";
import { relations } from "drizzle-orm";

export const userChurches = mysqlTable("user_churches", {
  id,
  userId: int("user_id").notNull().references(() => users.id, {
    onUpdate: "cascade",
    onDelete: "cascade",
  }),
  churchId: int("church_id").notNull().references(() => churches.id, {
    onUpdate: "cascade",
    onDelete: "cascade",
  }),
  createdAt,
  updatedAt,
});

export const userChurchesRelations = relations(userChurches, ({ one }) => ({
  user: one(users, {
    fields: [userChurches.userId],
    references: [users.id],
  }),
  church: one(churches, {
    fields: [userChurches.churchId],
    references: [churches.id],
  }),
}));

export type UserChurch = typeof userChurches.$inferSelect;
export type NewUserChurch = typeof userChurches.$inferInsert;
