import { useQueryClient, useMutation } from "@tanstack/react-query"
import type { ApiError } from "@/types/Api"
import { teamApi } from "@/modules/teams/api-client/teams"
import { teamKeys } from "@/modules/teams/types/team-keys"
import { toast } from "@/lib/toast"
import type { TeamResponse, CreateTeamData, UpdateTeamData } from "@/modules/teams/types"
import { useTranslation } from "@/context/i18n-context"

export const useTeamsMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const refreshLists = () => {
    queryClient.invalidateQueries({ queryKey: teamKeys.lists() })
    queryClient.invalidateQueries({ queryKey: ['teams', 'statistics'] })
  }

  const create = useMutation<TeamResponse, ApiError, CreateTeamData>({
    mutationFn: (data) => teamApi.create(data),
    onSuccess: () => {
      refreshLists()
      toast.success(t("teams.messages.create_success"))
    },
    onError: (error) => toast.error(t("teams.messages.create_error"), { description: error.message }),
  })

  const update = useMutation<TeamResponse, ApiError, UpdateTeamData>({
    mutationFn: ({ id, ...data }) => teamApi.update(id, data),
    onSuccess: (_, { id }) => {
      refreshLists()
      queryClient.invalidateQueries({ queryKey: teamKeys.detail(id) })
      toast.success(t("teams.messages.update_success"))
    },
    onError: (error) => toast.error(t("teams.messages.update_error"), { description: error.message }),
  })

  const destroy = useMutation<void, ApiError, string>({
    mutationFn: (id) => teamApi.delete(id),
    onSuccess: (_, id) => {
      refreshLists()
      queryClient.removeQueries({ queryKey: teamKeys.detail(id) })
      toast.success(t("teams.messages.delete_success"))
    },
    onError: (error) => toast.error(t("teams.messages.delete_error"), { description: error.message }),
  })

  return { create, update, destroy, isLoading: create.isPending || update.isPending || destroy.isPending }
}
