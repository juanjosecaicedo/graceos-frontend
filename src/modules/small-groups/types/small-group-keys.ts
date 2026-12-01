import { SmallGroupFilters } from "./payloads";

export const smallGroupKeys = {
  all: ["small-groups"] as const,
  lists: () => ["small-groups", "lists"] as const,
  list: (filters: SmallGroupFilters) =>
    ["small-groups", "lists", filters] as const,
  details: () => ["small-groups", "detail"] as const,
  detail: (id: string | number) => ["small-groups", "detail", id] as const,
  sessions: (id: string | number) => ["small-groups", "sessions", id] as const,
};
