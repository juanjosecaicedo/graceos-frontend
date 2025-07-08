import {env} from "@/data/env/server"
import {drizzle} from "drizzle-orm/mysql2"
import * as schema from "@/drizzle/schema"

export const db = drizzle(env.DATABASE_URL, {
  schema,
  mode: "default"
})
