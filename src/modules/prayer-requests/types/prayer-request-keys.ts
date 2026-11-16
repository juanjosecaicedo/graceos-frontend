import { PrayerRequestFilters } from "./payloads";

export const prayerRequestKeys = {
  all: ["prayer-requests"] as const,
  lists: () => ["prayer-requests", "lists"] as const,
  list: (filters: PrayerRequestFilters) =>
    ["prayer-requests", "lists", filters] as const,
  details: () => ["prayer-requests", "detail"] as const,
  detail: (id: string | number) => ["prayer-requests", "detail", id] as const,
};
