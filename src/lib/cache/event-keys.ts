import {EventFilters} from "@/types/events";

export const eventKeys = {
  all: ['events'] as const,

  lists: () => [eventKeys.all, 'list'] as const,
  list: (filters: EventFilters) => [
    ...eventKeys.lists(),
    {
      search: filters.search ?? '',
      page: filters.page ?? 1,
      perPage: filters.perPage ?? 10,
      sortBy: filters.sortBy ?? '',
      sortOrder: filters.sortOrder ?? 'asc',
    },
  ] as const,

  details: () => [eventKeys.all, 'detail'] as const,
  detail: (id: string | number) => [...eventKeys.details(), id] as const,

  statistics: () => [eventKeys.all, 'statistics'] as const,
}