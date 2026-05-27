import { useQueryClient, useMutation } from "@tanstack/react-query"
import { ApiError } from "@/types/Api"
import { teamApi } from "@/modules/teams/api-client/teams"
import { teamKeys } from "@/lib/cache/team-keys"
import { toast } from "sonner"
import type { TeamResource, CreateTeamData, UpdateTeamData } from "@/modules/teams/types"

export const useTeamsMutations = () => {
  const queryClient = useQueryClient()

  const create = useMutation<TeamResource, ApiError, CreateTeamData>({
    mutationFn: (data) => teamApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.lists() })
      toast.success('Equipo creado con éxito.', { position: 'top-right' })
    },
    onError: (error) => {
      toast.error('Error al crear el equipo', {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const update = useMutation<TeamResource, ApiError, UpdateTeamData>({
    mutationFn: ({ id, ...data }) => teamApi.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: teamKeys.lists() })
      queryClient.invalidateQueries({ queryKey: teamKeys.detail(id) })
      toast.success('Equipo actualizado', { position: 'top-right' })
    },
    onError: (error) => {
      toast.error('Error al actualizar el equipo', {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const destroy = useMutation<void, ApiError, string>({
    mutationFn: (id) => teamApi.delete(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: teamKeys.lists() })
      queryClient.removeQueries({ queryKey: teamKeys.detail(id) })
      toast.success('Equipo eliminado con éxito.', { position: 'top-right' })
    },
    onError: (error) => {
      toast.error('Error al eliminar el equipo', {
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
