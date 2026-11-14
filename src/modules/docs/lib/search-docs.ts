import type { DocSearchItem } from "@/modules/docs/types";

export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function filterDocSearchItems(
  items: DocSearchItem[],
  query: string
): DocSearchItem[] {
  const normalized = normalizeText(query);
  if (!normalized) return items;

  const tokens = normalized.split(/\s+/).filter(Boolean);
  return items
    .map((item) => {
      const title = normalizeText(item.title);
      const desc = normalizeText(item.description);
      const headings = normalizeText(item.headings.join(" "));
      const haystack = `${title} ${desc} ${headings} ${item.slug}`;
      if (!tokens.every((token) => haystack.includes(token))) return null;

      const score =
        (tokens.every((t) => title.includes(t)) ? 3 : 0) +
        (tokens.every((t) => desc.includes(t)) ? 2 : 0) +
        1;
      return { item, score };
    })
    .filter((entry): entry is { item: DocSearchItem; score: number } => entry !== null)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);
}
