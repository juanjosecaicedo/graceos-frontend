import { useQueryClient, useMutation } from "@tanstack/react-query"
import { UserResource, CreateUserData, UpdateUserData } from "@/modules/users/types"
import { ApiError } from "@/types/Api"
import { userApi } from "@/modules/users/api-client/users"
import { userKeys } from "@/lib/cache/user-keys"
import { toast } from "sonner"

export const useUsersMutations = () => {
  const queryClient = useQueryClient()

  const create = useMutation<UserResource, ApiError, CreateUserData>({
    mutationFn: (data) => userApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.lists() })
      toast.success('Usuario creado con éxito.', { position: 'top-right' })
    },
    onError: (error) => {
      toast.error('Error al crear el usuario', {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const update = useMutation<UserResource, ApiError, UpdateUserData>({
    mutationFn: ({ id, ...data }) => userApi.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: userKeys.lists() })
      queryClient.invalidateQueries({ queryKey: userKeys.detail(id) })
      toast.success('Usuario actualizado', { position: 'top-right' })
    },
    onError: (error) => {
      toast.error('Error al actualizar el usuario', {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const destroy = useMutation<void, ApiError, string>({
    mutationFn: (id) => userApi.delete(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: userKeys.lists() })
      queryClient.removeQueries({ queryKey: userKeys.detail(id) })
      toast.success('Usuario eliminado con éxito.', { position: 'top-right' })
    },
    onError: (error) => {
      toast.error('Error al eliminar usuario', {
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
