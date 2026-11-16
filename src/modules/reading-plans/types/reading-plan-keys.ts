import { ReadingPlanFilters } from "./payloads";

export const readingPlanKeys = {
  all: ["reading-plans"] as const,
  lists: () => ["reading-plans", "lists"] as const,
  list: (filters: ReadingPlanFilters) =>
    ["reading-plans", "lists", filters] as const,
  details: () => ["reading-plans", "detail"] as const,
  detail: (id: string | number) => ["reading-plans", "detail", id] as const,
};
