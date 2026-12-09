import { useMemo, useState } from "react"
import { useTeamRoster } from "@/modules/teams/hooks/useTeamsQueries"
import { useDebouncedValue } from "@/modules/teams/hooks/useDebouncedValue"
import { useLoadMoreRef } from "@/modules/teams/hooks/useLoadMoreRef"

export const useTeamRosterState = (teamId: string) => {
  const [search, setSearch] = useState("")
  const [onlyLeaders, setOnlyLeaders] = useState(false)
  const debounced = useDebouncedValue(search.trim())

  const filters = useMemo(() => ({
    search: debounced || undefined,
    is_leader: onlyLeaders ? true : undefined,
    per_page: 20,
  }), [debounced, onlyLeaders])

  const query = useTeamRoster(teamId, filters)
  const loadMoreRef = useLoadMoreRef({
    hasNextPage: !!query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: query.fetchNextPage,
  })

  const items = useMemo(() => query.data?.pages.flatMap((p) => p.data) ?? [], [query.data])
  const total = query.data?.pages[0]?.meta.total ?? 0

  return {
    search, setSearch, onlyLeaders, setOnlyLeaders, isFiltering: !!debounced || onlyLeaders,
    items, total, loadMoreRef,
    isLoading: query.isLoading,
    isFetchingNextPage: query.isFetchingNextPage,
    hasNextPage: !!query.hasNextPage,
  }
}
