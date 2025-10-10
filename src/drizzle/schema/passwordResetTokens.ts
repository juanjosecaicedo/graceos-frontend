import { mysqlTable, int, varchar, text, timestamp } from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers";
import {users} from "@/drizzle/schema/users";

export const passwordResetTokens = mysqlTable("password_reset_tokens", {
  id,
  userId: int('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  token: varchar('token', { length: 64 }).unique().notNull(),
  createdAt,
  updatedAt,
})

export type PasswordResetTokens = typeof passwordResetTokens.$inferSelect
export type NewPasswordResetToken = typeof passwordResetTokens.$inferInsert
