import { churches, members } from "@/drizzle/schema"
import { db } from "@/drizzle/db"
import { seed } from "drizzle-seed";

async function main() {
  await seed(db, churches, { count: 50 })
}

main()
