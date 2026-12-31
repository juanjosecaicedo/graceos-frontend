import type { SermonFilters } from "./index";
import type { SeriesFilters } from "./series";

export const sermonKeys = {
  all: ["sermons"] as const,
  lists: () => ["sermons", "lists"] as const,
  list: (filters: SermonFilters) => ["sermons", "lists", filters] as const,
  details: () => ["sermons", "detail"] as const,
  detail: (id: string | number) => ["sermons", "detail", String(id)] as const,
};

export const seriesKeys = {
  all: ["sermon-series"] as const,
  lists: () => ["sermon-series", "lists"] as const,
  list: (filters: SeriesFilters) => ["sermon-series", "lists", filters] as const,
  details: () => ["sermon-series", "detail"] as const,
  detail: (id: string | number) => ["sermon-series", "detail", String(id)] as const,
};
