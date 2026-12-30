import type { SpiritualTrackingFilters } from ".";

export const spiritualTrackingKeys = {
  all: ["spiritual-tracking"] as const,
  lists: () => ["spiritual-tracking", "lists"] as const,
  list: (filters: SpiritualTrackingFilters) => ["spiritual-tracking", "lists", filters] as const,
};
