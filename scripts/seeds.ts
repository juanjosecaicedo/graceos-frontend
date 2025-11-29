import { churches, members } from "@/drizzle/schema"
import { seed } from "drizzle-seed";
import { env } from "@/data/env/server"
import { drizzle } from "drizzle-orm/mysql2"

async function main() {
  const db = drizzle(env.DATABASE_URL)
  const result = await seed(db, { churches: churches }).refine((f) => ({
    churches: {
      count: 100,
      columns: {
        id: f.intPrimaryKey({
          minValue: 100,
          maxValue: 10000,
          isUnique: true,
        }),
        name: f.companyName(),
        address: f.streetAddress(),
        phone: f.phoneNumber(),
        email: f.email(),
        type: f.valuesFromArray({
          values: ["iglesia_hija", "celula"],
        }),
        city: f.city(),
        state: f.state(),
        country: f.country(),
        foundationDate: f.date(),
        status: f.valuesFromArray({
          values: ["activa", "inactiva", "en_desarrollo"],
        }),
        responsibleId: f.default({
          defaultValue: null,
        }),
        assistantId: f.default({
          defaultValue: null,
        }),
        notes: f.string(),
        color: f.default({
          defaultValue: "#3B82F6",
        }),
        createdAt: f.date(),
        updatedAt: f.date(),
      },
    }
  }))
  console.log(result)
}

main()
