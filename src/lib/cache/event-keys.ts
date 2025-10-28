import {EventFilters} from "@/types/events";

export const eventKeys = {
  all: ['events'] as const,
  lists: () => ['events', 'list'] as const,
  list: (filters: EventFilters) => ['events', 'lists', filters] as const,
  details: () => ['events', 'detail'] as const,
  detail: (id: string | number) => ['events', 'detail', id] as const,
  statistics: () => ['events', 'statistics'] as const,
}