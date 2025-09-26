import {EventFilters} from "@/types/events";

export const eventKeys = {
  all: ['inventory'] as const,

  lists: () => [eventKeys.all, 'list'] as const,
  list: (filters: EventFilters) => [...eventKeys.lists(), filters] as const,

  details: () => [eventKeys.all, 'detail'] as const,
  detail: (id: string | number) => [...eventKeys.details(), id] as const,

  statistics: () => [eventKeys.all, 'statistics'] as const,
}