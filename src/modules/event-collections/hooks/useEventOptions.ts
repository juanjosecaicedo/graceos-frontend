import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { eventsApi } from "@/modules/events/api-client/events";
import { eventKeys } from "@/modules/events/types/event-keys";
import { useDebouncedValue } from "@/modules/teams/hooks/useDebouncedValue";

export const useSelectedEvent = (id: number | null) =>
  useQuery({ queryKey: eventKeys.detail(id ?? ""), queryFn: () => eventsApi.get(id!), enabled: id !== null });

/** Eventos paginados y con búsqueda para el selector. */
export function useEventOptions(search: string, enabled: boolean) {
  const filters = { search: useDebouncedValue(search, 300) || undefined, per_page: 20 };

  return useInfiniteQuery({
    queryKey: [...eventKeys.lists(), "options", filters],
    queryFn: ({ pageParam }) => eventsApi.index({ ...filters, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) => (meta.current_page < meta.last_page ? meta.current_page + 1 : undefined),
    enabled,
  });
}
