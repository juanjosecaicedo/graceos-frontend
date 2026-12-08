/** Splits a Markdown table row into trimmed cells, ignoring the outer pipes. */
const cells = (line: string) =>
  line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim().replace(/\*\*/g, ""));

const isSeparator = (line: string) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line);

/** First Markdown table in the text, as rows of cells (header first), or null. */
export function firstMarkdownTable(text: string): string[][] | null {
  const lines = text.split("\n");
  const start = lines.findIndex((line, i) => line.includes("|") && isSeparator(lines[i + 1] ?? ""));
  if (start === -1) return null;

  const rows = [cells(lines[start])];
  for (let i = start + 2; i < lines.length && lines[i].includes("|"); i++) rows.push(cells(lines[i]));
  return rows;
}

const csvCell = (value: string) => (/[",;\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);

/** Downloads the rows as a CSV file (UTF-8 with BOM so Excel keeps the accents). */
export function downloadCsv(rows: string[][], filename: string) {
  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: filename });
  link.click();
  URL.revokeObjectURL(url);
}
