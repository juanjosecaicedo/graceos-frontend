import { useQueryClient, useMutation } from "@tanstack/react-query"
import { UserResource, CreateUserData, UpdateUserData, UsersCollection } from "@/types/users"
import { ApiError } from "@/types/Api"
import { userApi as api } from "@/lib/api/users"
import { userKeys } from "@/lib/cache/user-keys"
import { toast } from "sonner"

export const useUsersMutations = () => {
  const queryClient = useQueryClient()

  const create = useMutation<UserResource, ApiError, CreateUserData>({
    mutationFn: (data) => api.create(data),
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
    mutationFn: ({ id, ...data }) => api.update(id, data),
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
    mutationFn: (id) => api.delete(id),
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
