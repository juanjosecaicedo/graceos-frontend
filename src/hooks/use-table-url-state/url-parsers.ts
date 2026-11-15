import type {
  DateRangeUrlValue,
  FilterFieldDefinition,
  ParsedSchemaFilters,
  SortDirection,
  SortMode,
  TableUrlSchema,
} from "./types";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parsePositiveInt(raw: string | null, fallback: number): number {
  if (!raw || !/^\d+$/.test(raw)) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : fallback;
}

export function parsePageSize(
  raw: string | null,
  fallback: number,
  allowed: readonly number[],
): number {
  const parsed = parsePositiveInt(raw, fallback);
  return allowed.includes(parsed) ? parsed : fallback;
}

export function isValidIsoDate(raw: string | null): raw is string {
  if (!raw || !ISO_DATE_RE.test(raw)) return false;
  const date = new Date(`${raw}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(raw);
}

export function getDateRangeKeys(key: string, def: Extract<FilterFieldDefinition, { type: "date-range" }>) {
  return {
    fromKey: def.fromKey ?? `${key}_from`,
    toKey: def.toKey ?? `${key}_to`,
  };
}

export function parseSortParams(
  params: URLSearchParams,
  sortMode: SortMode,
  defaultKey: string,
  defaultDirection: SortDirection,
): { sortKey: string; sortDirection: SortDirection } {
  const rawSort = params.get("sort")?.trim() ?? "";
  if (!rawSort) return { sortKey: defaultKey, sortDirection: defaultDirection };

  if (sortMode === "spatie") {
    const isDesc = rawSort.startsWith("-");
    return {
      sortKey: isDesc ? rawSort.slice(1) : rawSort,
      sortDirection: isDesc ? "desc" : "asc",
    };
  }

  const rawOrder = params.get("order");
  const sortDirection: SortDirection =
    rawOrder === "desc" || rawOrder === "asc" ? rawOrder : defaultDirection;
  return { sortKey: rawSort, sortDirection };
}

export function parseSchemaFilters<TSchema extends TableUrlSchema>(
  params: URLSearchParams,
  schema: TSchema,
): ParsedSchemaFilters<TSchema> {
  const result: Record<string, unknown> = {};

  for (const [key, def] of Object.entries(schema)) {
    if (def.type === "string") {
      const raw = params.get(key);
      const fallback = def.defaultValue ?? "";
      if (!raw) {
        result[key] = fallback;
      } else if (def.allowedValues && !def.allowedValues.includes(raw)) {
        result[key] = fallback;
      } else {
        result[key] = raw;
      }
    } else if (def.type === "multi") {
      const raw = params.get(key);
      const fallback = def.defaultValue ? [...def.defaultValue] : [];
      if (!raw) {
        result[key] = fallback;
      } else {
        const items = raw.split(",").map((s) => s.trim()).filter(Boolean);
        const valid = def.allowedValues
          ? items.filter((item) => def.allowedValues!.includes(item))
          : items;
        result[key] = valid.length > 0 ? valid : fallback;
      }
    } else if (def.type === "number") {
      const raw = params.get(key);
      result[key] = raw && /^\d+$/.test(raw) ? Number.parseInt(raw, 10) : def.defaultValue;
    } else if (def.type === "date-range") {
      const { fromKey, toKey } = getDateRangeKeys(key, def);
      const from = params.get(fromKey);
      const to = params.get(toKey);
      const range: DateRangeUrlValue = {};
      if (isValidIsoDate(from)) range.from = from;
      if (isValidIsoDate(to)) range.to = to;
      result[key] = range.from || range.to ? range : undefined;
    }
  }

  return result as ParsedSchemaFilters<TSchema>;
}
