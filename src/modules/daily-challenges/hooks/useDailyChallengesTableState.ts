import { useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { DailyChallengeFilters, dailyChallengeKeys } from "../types";
import { useDailyChallenges } from "./useDailyChallengesQueries";
import { useDailyChallengesMutations } from "./useDailyChallengesMutations";

const TABLE_SCHEMA = {
  status: { type: "string", defaultValue: "all", allowedValues: ["all", "draft", "published"] },
  difficulty: { type: "string", defaultValue: "all", allowedValues: ["all", "easy", "medium", "hard"] },
  scope: { type: "string", defaultValue: "all", allowedValues: ["all", "global", "church"] },
} as const;

const orUndefined = <T extends string>(value: T) => (value === "all" ? undefined : value);

export function useDailyChallengesTableState() {
  const queryClient = useQueryClient();
  const urlState = useTableUrlState({ schema: TABLE_SCHEMA, defaultPage: 1, defaultPageSize: 15 });

  const filters: DailyChallengeFilters = useMemo(
    () => ({
      search: urlState.search || undefined,
      status: orUndefined(urlState.filters.status) as DailyChallengeFilters["status"],
      difficulty: orUndefined(urlState.filters.difficulty) as DailyChallengeFilters["difficulty"],
      scope: orUndefined(urlState.filters.scope) as DailyChallengeFilters["scope"],
      page: urlState.page,
      per_page: urlState.perPage,
    }),
    [urlState.search, urlState.filters.status, urlState.filters.difficulty, urlState.filters.scope, urlState.page, urlState.perPage],
  );

  const query = useDailyChallenges(filters);
  const { destroy, isLoading: mutating } = useDailyChallengesMutations();

  return {
    urlState,
    challenges: query.data?.data ?? [],
    meta: query.data?.meta,
    loading: query.isLoading || mutating,
    handleDelete: (id: string) => destroy.mutateAsync(id),
    handleRefresh: () => queryClient.invalidateQueries({ queryKey: dailyChallengeKeys.lists() }),
  };
}
