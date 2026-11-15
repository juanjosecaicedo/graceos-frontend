import type { DateRange } from "react-day-picker";
import type { DateRangeUrlValue } from "./types";

export { useTableUrlState } from "./useTableUrlState";
export { toBackendParams } from "./backend-mapper";
export type { BackendParamsOptions } from "./backend-mapper";
export type {
  DateRangeUrlValue,
  FilterFieldDefinition,
  InferFilterValue,
  ParsedSchemaFilters,
  SortDirection,
  SortMode,
  TableUrlSchema,
  TableUrlState,
  UseTableUrlStateOptions,
  UseTableUrlStateReturn,
} from "./types";

function parseLocalIsoDate(iso?: string): Date | undefined {
  if (!iso) return undefined;
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return undefined;
  return new Date(y, m - 1, d);
}

function formatLocalIsoDate(date?: Date): string | undefined {
  if (!date || Number.isNaN(date.getTime())) return undefined;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function dateRangeFromUrl(range?: DateRangeUrlValue): DateRange | undefined {
  if (!range?.from && !range?.to) return undefined;
  return { from: parseLocalIsoDate(range.from), to: parseLocalIsoDate(range.to) };
}

export function dateRangeToUrl(range?: DateRange): DateRangeUrlValue | undefined {
  const from = formatLocalIsoDate(range?.from);
  const to = formatLocalIsoDate(range?.to);
  return from || to ? { from, to } : undefined;
}
