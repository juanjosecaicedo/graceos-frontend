import type { GatheringFilters, PeopleFilters } from "./gatherings";

export const attendanceKeys = {
  all: ["attendances"] as const,
  gatherings: (filters: GatheringFilters) => ["attendances", "gatherings", filters] as const,
  trend: (serviceId?: number) => ["attendances", "trend", serviceId ?? null] as const,
  people: (filters: PeopleFilters) => ["attendances", "people", filters] as const,
  rosters: () => ["attendances", "roster"] as const,
  roster: (key: string) => ["attendances", "roster", key] as const,
};
