import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { dailyVerseAssignmentsApi } from "../api-client/assignments";
import { dailyVerseKeys } from "../types/daily-verse-keys";
import type { DailyVerseAssignmentFilters } from "../types";

export function useDailyVerseAssignments(filters: DailyVerseAssignmentFilters = {}) {
  return useQuery({
    queryKey: dailyVerseKeys.assignmentList(filters),
    queryFn: () => dailyVerseAssignmentsApi.index(filters),
  });
}

export function useDailyVerseAssignment(id: string | number, enabled = true) {
  return useQuery({
    queryKey: dailyVerseKeys.assignmentDetail(id),
    queryFn: () => dailyVerseAssignmentsApi.get(id),
    enabled: Boolean(id) && enabled,
  });
}

export function useSuggestedMembersInfinite(
  params: {
    search?: string;
    church_id?: number;
    only_with_contact?: boolean;
    per_page?: number;
  },
  enabled = true,
) {
  return useInfiniteQuery({
    queryKey: dailyVerseKeys.members(params),
    queryFn: ({ pageParam = 1 }) =>
      dailyVerseAssignmentsApi.getSuggestedMembers({
        ...params,
        page: pageParam as number,
        per_page: params.per_page ?? 20,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { current_page, last_page } = lastPage.meta;
      return current_page < last_page ? current_page + 1 : undefined;
    },
    enabled,
  });
}

