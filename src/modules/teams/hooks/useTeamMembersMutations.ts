import { useMutation, useQueryClient } from "@tanstack/react-query"
import { teamMembersApi } from "@/modules/teams/api-client/team-members"
import { teamKeys } from "@/lib/cache/team-keys"
import type { TeamMember } from "@/modules/teams/types"

interface SaveMembersVars {
  teamId: number
  members: TeamMember[]
}

export const useTeamMembersMutations = () => {
  const queryClient = useQueryClient()

  const removeMember = useMutation({
    mutationFn: (teamMemberId: string) => teamMembersApi.delete(teamMemberId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.lists() })
    },
  })

  const saveMembers = useMutation({
    mutationFn: async ({ teamId, members }: SaveMembersVars) => {
      const newMembers = members.filter(m => !m.team_member_id)
      const existingMembers = members.filter(m => m.team_member_id)

      if (newMembers.length > 0) {
        await teamMembersApi.bulkCreate({
          team_id: teamId,
          member_ids: newMembers.map(m => Number(m.id)),
          is_leader: false,
        })
      }

      await Promise.all(
        existingMembers.map(m =>
          teamMembersApi.update(m.team_member_id!, { is_leader: m.is_leader })
        )
      )
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.lists() })
    },
  })

  return {
    removeMember,
    saveMembers,
    isPending: removeMember.isPending || saveMembers.isPending,
  }
}
