import { mysqlTable, int, text, mysqlEnum } from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers";
import { relations } from "drizzle-orm";
import { users } from "@/drizzle/schema/users";

export const feedbacks = mysqlTable("feedbacks", {
  id,
  userId: int("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: mysqlEnum("type", ["bug_report", "feature_idea", "general"]).notNull().default("general"),
  message: text("message").notNull(),
  status: mysqlEnum("status", ["pending", "reviewed", "resolved"]).notNull().default("pending"),
  createdAt,
  updatedAt,
})

export const feedbackRelations = relations(feedbacks, ({ one }) => ({
  user: one(users, {
    fields: [feedbacks.userId],
    references: [users.id],
  }),
}))

export type Feedback = typeof feedbacks.$inferSelect
export type NewFeedback = typeof feedbacks.$inferInsert
