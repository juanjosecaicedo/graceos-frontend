import { useMemo, useState } from "react"
import { useInfiniteMembers } from "@/modules/members/hooks/useMembersQueries"
import { useTeamMemberIds } from "@/modules/teams/hooks/useTeamsQueries"
import { useTeamRosterMutations } from "@/modules/teams/hooks/useTeamRosterMutations"
import { useDebouncedValue } from "@/modules/teams/hooks/useDebouncedValue"
import { useLoadMoreRef } from "@/modules/teams/hooks/useLoadMoreRef"

export interface PickedMember { id: number; name: string; color: string }

interface Options { teamId: string; churchId?: number; open: boolean; onDone: () => void }

export const useTeamMemberPicker = ({ teamId, churchId, open, onDone }: Options) => {
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<PickedMember[]>([])
  const [asLeaders, setAsLeaders] = useState(false)
  const debounced = useDebouncedValue(search.trim())
  const { add } = useTeamRosterMutations(teamId)

  const query = useInfiniteMembers(
    { search: debounced || undefined, perPage: 20, status: "active", is_visitor: false, church_id: churchId },
    { enabled: open && !!churchId },
  )
  const inTeam = useTeamMemberIds(teamId, open)
  const loadMoreRef = useLoadMoreRef({
    hasNextPage: !!query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: query.fetchNextPage,
  })

  const members = useMemo(() => query.data?.pages.flatMap((p) => p.data) ?? [], [query.data])
  const selectedIds = useMemo(() => new Set(selected.map((m) => m.id)), [selected])

  const toggle = (member: PickedMember) => setSelected((prev) =>
    prev.some((m) => m.id === member.id) ? prev.filter((m) => m.id !== member.id) : [...prev, member])

  const reset = () => { setSearch(""); setSelected([]); setAsLeaders(false) }

  const submit = () => {
    if (!selected.length) return
    add.mutate({ ids: selected.map((m) => m.id), is_leader: asLeaders }, {
      onSuccess: () => { reset(); onDone() },
    })
  }

  return {
    search, setSearch, isSearching: !!debounced,
    members, total: query.data?.pages[0]?.meta.total ?? 0,
    isLoading: query.isLoading || inTeam.isLoading,
    isFetchingNextPage: query.isFetchingNextPage,
    hasNextPage: !!query.hasNextPage,
    loadMoreRef,
    inTeam: inTeam.data ?? new Set<number>(),
    selected, selectedIds, toggle, asLeaders, setAsLeaders,
    reset, submit, isSaving: add.isPending,
  }
}
