import { useMutation, useQueryClient } from "@tanstack/react-query"
import type { ApiError } from "@/types/Api"
import { useTranslation } from "@/context/i18n-context"
import { toast } from "@/lib/toast"
import { teamMembersApi } from "@/modules/teams/api-client/team-members"
import { teamKeys } from "@/modules/teams/types/team-keys"
import type { TeamMemberResource } from "@/modules/teams/types"
import { memberName, patchRoster, pluralKey, restoreRoster, type RosterSnapshot } from "@/modules/teams/utils/team-member"

interface AddVars { ids: number[]; is_leader: boolean; undo?: boolean }
interface LeaderVars { item: TeamMemberResource; value: boolean }
type Ctx = { snapshots: RosterSnapshot }

export const useTeamRosterMutations = (teamId: string) => {
  const client = useQueryClient()
  const { t } = useTranslation()

  const refresh = () => {
    client.invalidateQueries({ queryKey: teamKeys.rosters(teamId) })
    client.invalidateQueries({ queryKey: teamKeys.memberIds(teamId) })
    client.invalidateQueries({ queryKey: teamKeys.detail(teamId) })
    client.invalidateQueries({ queryKey: teamKeys.lists() })
    client.invalidateQueries({ queryKey: ['teams', 'statistics'] })
  }

  const add = useMutation<unknown, ApiError, AddVars>({
    mutationFn: ({ ids, is_leader }) => teamMembersApi.bulkCreate({ team_id: Number(teamId), member_ids: ids, is_leader }),
    onSuccess: (_, { ids, undo }) => {
      if (!undo) toast.success(t(pluralKey("teams.roster.added", ids.length), { count: ids.length }))
    },
    onError: (error) => toast.error(t("teams.roster.add_error"), { description: error.message }),
    onSettled: refresh,
  })

  const setLeader = useMutation<unknown, ApiError, LeaderVars, Ctx>({
    mutationFn: ({ item, value }) => teamMembersApi.update(item.id, { is_leader: value }),
    onMutate: async ({ item, value }) => {
      await client.cancelQueries({ queryKey: teamKeys.rosters(teamId) })
      const snapshots = patchRoster(client, teamId, (items) => items.map((i) =>
        i.id === item.id ? { ...i, attributes: { ...i.attributes, is_leader: value } } : i))
      return { snapshots }
    },
    onSuccess: (_, { item, value }) =>
      toast.success(t(value ? "teams.roster.made_leader" : "teams.roster.unmade_leader", { name: memberName(item) })),
    onError: (error, _, ctx) => {
      restoreRoster(client, ctx?.snapshots)
      toast.error(t("teams.roster.update_error"), { description: error.message })
    },
    onSettled: refresh,
  })

  const remove = useMutation<unknown, ApiError, TeamMemberResource, Ctx>({
    mutationFn: (item) => teamMembersApi.delete(item.id),
    onMutate: async (item) => {
      await client.cancelQueries({ queryKey: teamKeys.rosters(teamId) })
      return { snapshots: patchRoster(client, teamId, (items) => items.filter((i) => i.id !== item.id)) }
    },
    onSuccess: (_, item) => toast.success(t("teams.roster.removed", { name: memberName(item) }), {
      action: {
        label: t("teams.roster.undo"),
        onClick: () => add.mutate({ ids: [item.attributes.member_id], is_leader: item.attributes.is_leader, undo: true }),
      },
    }),
    onError: (error, _, ctx) => {
      restoreRoster(client, ctx?.snapshots)
      toast.error(t("teams.roster.remove_error"), { description: error.message })
    },
    onSettled: refresh,
  })

  return { add, setLeader, remove }
}
