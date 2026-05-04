import { db } from "../src/drizzle/db";
import { sql } from "drizzle-orm";

async function renameTables() {
  const renames = [
    ["recuados", "event_collections"],
    ["recuado_payments", "event_collection_payments"],
    ["recuado_items", "event_collection_items"],
    ["recuado_sales", "event_collection_sales"],
    ["recuado_meta", "event_collection_meta"]
  ];

  for (const [oldName, newName] of renames) {
    try {
      console.log(`Renaming ${oldName} to ${newName}...`);
      await db.execute(sql.raw(`RENAME TABLE ${oldName} TO ${newName}`));
      console.log(`Successfully renamed ${oldName}`);
    } catch (e) {
      console.error(`Failed to rename ${oldName}: ${e instanceof Error ? e.message : e}`);
      try {
        console.log(`Checking if ${newName} already exists...`);
        await db.execute(sql.raw(`DESCRIBE ${newName}`));
        console.log(`${newName} already exists.`);
      } catch (innerE) {
        console.log(`${newName} does not exist and rename failed.`);
      }
    }
  }
}

renameTables().then(() => process.exit(0)).catch((e) => {
  console.error(e);
  process.exit(1);
});
