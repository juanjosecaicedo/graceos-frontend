import { useInfiniteQuery } from "@tanstack/react-query";
import { teamApi } from "@/modules/teams/api-client/teams";
import { useDebouncedValue } from "@/modules/teams/hooks/useDebouncedValue";

/** Teams of one church, paginated and searchable, for the intercessor team picker. */
export const useIntercessorTeamOptions = (churchId: number | undefined, search: string, enabled: boolean) => {
  const debounced = useDebouncedValue(search, 300);

  return useInfiniteQuery({
    queryKey: ["prayer-requests", "intercessor-teams", churchId, debounced],
    queryFn: ({ pageParam }) =>
      teamApi.index({ church_id: churchId, search: debounced || undefined, page: pageParam, per_page: 20 }),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.meta.current_page < last.meta.last_page ? last.meta.current_page + 1 : undefined,
    enabled: enabled && Boolean(churchId),
  });
};
