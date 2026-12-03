/** Short names for a section's badge, as chord apps show them: "Verso 2" → "V2". */
const FAMILIES: [RegExp, string][] = [
  [/^(intro|introducci[oó]n)/i, "IN"],
  [/^(pre[\s-]?(coro|estribillo|chorus))/i, "PC"],
  [/^(post[\s-]?(coro|chorus))/i, "PO"],
  [/^(verso|verse|estrofa)/i, "V"],
  [/^(coro|estribillo|chorus|refr[aá]n)/i, "C"],
  [/^(puente|bridge)/i, "P"],
  [/^(interludio|interlude|intermedio)/i, "IT"],
  [/^instrumental/i, "I"],
  [/^solo/i, "S"],
  [/^(final|outro|coda|ending)/i, "F"],
  [/^tag/i, "T"],
  [/^tab/i, "TB"],
  [/^primera\s+parte/i, "1P"],
  [/^segunda\s+parte/i, "2P"],
  [/^tercera\s+parte/i, "3P"],
];

/**
 * "Verso 2" → "V2", "Estribillo" → "C", "Pre-coro" → "PC", "Coro (variación)" → "C′".
 * Unknown names use their initials: "Llamado final" → "LF".
 */
export function sectionAbbr(name: string): string {
  const clean = name.trim();
  const variation = /\(.*\)\s*$/.test(clean);
  const base = clean.replace(/\s*\(.*\)\s*$/, "");
  const number = base.match(/(\d+)\s*$/)?.[1] ?? "";
  const family = FAMILIES.find(([re]) => re.test(base))?.[1];
  const letters = family ?? base
    .replace(/\d+\s*$/, "")
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
  const abbr = `${letters || "?"}${family?.match(/^\dP$/) ? "" : number}`;
  return variation ? `${abbr}′` : abbr;
}
