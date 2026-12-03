// Regenera la lista de namespaces y sus tipos a partir de src/lang/es/*.json
import { readdirSync, writeFileSync } from "node:fs";

const HEADER = "// Archivo generado con `pnpm i18n:generate`. No editar a mano.\n";
const names = readdirSync("src/lang/es")
  .filter((file) => file.endsWith(".json"))
  .map((file) => file.slice(0, -5))
  .sort();

const rows = [" "];
for (const name of names) {
  if (rows.at(-1).length + name.length > 95) rows.push(" ");
  rows[rows.length - 1] += ` "${name}",`;
}
writeFileSync(
  "src/lang/namespaces.ts",
  `${HEADER}export const namespaces = [\n${rows.join("\n")}\n] as const;\n`,
);

const SIZE = 45;
const parts = [];
for (let i = 0; i * SIZE < names.length; i++) {
  const chunk = names.slice(i * SIZE, (i + 1) * SIZE);
  const id = (name) => `ns_${name.replaceAll("-", "__")}`;
  const imports = chunk.map((n) => `import type ${id(n)} from "@/lang/es/${n}.json";`);
  const fields = chunk.map((n) => `  "${n}": typeof ${id(n)};`);
  writeFileSync(
    `src/types/i18n-resources/part-${i + 1}.ts`,
    `${HEADER}${imports.join("\n")}\n\nexport type Part${i + 1} = {\n${fields.join("\n")}\n};\n`,
  );
  parts.push(i + 1);
}
writeFileSync(
  "src/types/i18n-resources/index.ts",
  HEADER +
    parts.map((p) => `import type { Part${p} } from "./part-${p}";\n`).join("") +
    `\nexport type Resources = ${parts.map((p) => `Part${p}`).join(" & ")};\n`,
);
console.log(`${names.length} namespaces generados`);
