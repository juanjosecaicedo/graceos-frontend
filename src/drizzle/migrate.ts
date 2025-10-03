import {env} from "@/data/env/server";

import {drizzle} from "drizzle-orm/mysql2";
import {migrate} from "drizzle-orm/mysql2/migrator";
import mysql from "mysql2";

const migrationClient = mysql.createConnection(env.DATABASE_URL);

async function main() {
  await migrate(drizzle(migrationClient), {
    migrationsFolder: "./src/drizzle/migrations",
  })

  await migrationClient.end();
}

//main().then( () =>  migrationClient.end());
main().then(() => {
  console.log("Migration completed successfully. ✅");
});