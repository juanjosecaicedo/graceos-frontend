import { useQueryClient, useMutation } from "@tanstack/react-query"
import { ApiError } from "@/types/Api"
import { teamApi } from "@/modules/teams/api-client/teams"
import { toast } from "@/lib/toast"
import type { TeamResource, CreateTeamData, UpdateTeamData } from "@/modules/teams/types"
import { useTranslation } from "@/context/i18n-context"

export const useTeamsMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const create = useMutation<TeamResource, ApiError, CreateTeamData>({
    mutationFn: (data) => teamApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams', 'lists'] })
      toast.success(t("teams.messages.create_success"), { position: 'top-right' })
    },
    onError: (error) => {
      toast.error(t("teams.messages.create_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const update = useMutation<TeamResource, ApiError, UpdateTeamData>({
    mutationFn: ({ id, ...data }) => teamApi.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['teams', 'lists'] })
      queryClient.invalidateQueries({ queryKey: ['teams', 'detail', id] })
      toast.success(t("teams.messages.update_success"), { position: 'top-right' })
    },
    onError: (error) => {
      toast.error(t("teams.messages.update_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const destroy = useMutation<void, ApiError, string>({
    mutationFn: (id) => teamApi.delete(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['teams', 'lists'] })
      queryClient.removeQueries({ queryKey: ['teams', 'detail', id] })
      toast.success(t("teams.messages.delete_success"), { position: 'top-right' })
    },
    onError: (error) => {
      toast.error(t("teams.messages.delete_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  return {
    create,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  }
}
