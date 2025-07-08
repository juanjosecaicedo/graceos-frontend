import {timestamp, int} from "drizzle-orm/mysql-core";

export const id = int('id').primaryKey().autoincrement();
export const createdAt = timestamp('created_at')
    .notNull()
    .defaultNow();
export const updatedAt = timestamp('updated_at')
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());