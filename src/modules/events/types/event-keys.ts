import { EventFilters } from "@/modules/events/types";

export const eventKeys = {
  all: ['events'] as const,
  lists: () => ['events', 'lists'] as const,
  list: (filters: EventFilters) => ['events', 'lists', filters] as const,
  details: () => ['events', 'detail'] as const,
  detail: (id: string | number) => ['events', 'detail', id] as const,
  statistics: () => ['events', 'statistics'] as const,
}