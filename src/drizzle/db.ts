import {env} from "@/data/env/server"
import {drizzle} from "drizzle-orm/mysql2"
import * as schema from "@/drizzle/schema"

console.log("DATABASE_URL:", env.DATABASE_URL)
export const db = drizzle(env.DATABASE_URL, {
  schema,
  mode: "default"
})

const pool = db.$client
pool.on("connection", (connection) => console.log("Connected to database"))
pool.on("error", (error) => console.error("Database connection error:", error))