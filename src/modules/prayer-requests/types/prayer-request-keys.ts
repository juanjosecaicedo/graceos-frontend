import { PrayerRequestFilters } from "./payloads";

export const prayerRequestKeys = {
  all: ["prayer-requests"] as const,
  lists: () => ["prayer-requests", "lists"] as const,
  list: (filters: PrayerRequestFilters) =>
    ["prayer-requests", "lists", filters] as const,
  details: () => ["prayer-requests", "detail"] as const,
  detail: (id: string | number) => ["prayer-requests", "detail", id] as const,
  statistics: () => ["prayer-requests", "statistics"] as const,
  settings: (churchId?: number) => ["prayer-requests", "settings", churchId] as const,
  activity: (id: string | number) => ["prayer-requests", "activity", id] as const,
  updates: (id: string | number) => ["prayer-requests", "activity", id, "updates"] as const,
  encouragements: (id: string | number) => ["prayer-requests", "activity", id, "encouragements"] as const,
  prayers: (id: string | number) => ["prayer-requests", "activity", id, "prayers"] as const,
};
