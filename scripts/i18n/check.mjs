// Falla si faltan claves literales de t()/__() o si es y en no coinciden.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const flatten = (node, prefix) =>
  Object.entries(node).flatMap(([key, value]) =>
    value && typeof value === "object"
      ? flatten(value, `${prefix}.${key}`)
      : [`${prefix}.${key}`],
  );

const load = (locale) =>
  new Set(
    readdirSync(`src/lang/${locale}`).flatMap((file) =>
      flatten(JSON.parse(readFileSync(`src/lang/${locale}/${file}`, "utf8")), file.slice(0, -5)),
    ),
  );

const dictionaries = { es: load("es"), en: load("en") };
const used = new Set([...dictionaries.es, ...dictionaries.en]);
const CALL = /(?<![\w.])(?:t|__)\(\s*(["'`])((?:(?!\1|\$\{).)+)\1\s*[,)]/g;

for (const file of readdirSync("src", { recursive: true })) {
  if (!/\.tsx?$/.test(file)) continue;
  for (const match of readFileSync(join("src", file), "utf8").matchAll(CALL)) used.add(match[2]);
}

let missing = 0;
for (const [locale, keys] of Object.entries(dictionaries)) {
  for (const key of [...used].sort()) {
    if (keys.has(key)) continue;
    console.log(`[${locale}] falta ${key}`);
    missing++;
  }
}
console.log(missing ? `${missing} claves faltantes` : "Traducciones completas");
process.exit(missing ? 1 : 0);
