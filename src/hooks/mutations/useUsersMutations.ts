import {useQueryClient, useMutation} from "@tanstack/react-query";
import {User, CreateData, UpdateData} from "@/types/users"
import {ApiError} from "@/types/Api";
import {userApi as api} from "@/lib/api/users";
import {userKeys} from "@/lib/cache/user-keys";
import {toast } from "sonner"

type CreateEventContext = {
  previousEvents: unknown
  tempItem: User
}

type UpdateContext = {
  previousItem: unknown
  previousLists: unknown
  id: string | number
}

type DeleteEventContext = UpdateContext

export const useUsersMutations = () => {
  const queryClient = useQueryClient();

  const create = useMutation<User, ApiError, CreateData, CreateEventContext>({
    mutationFn: (data: CreateData) => api.create(data),
    onMutate: async (newItem): Promise<CreateEventContext> => {
      await queryClient.cancelQueries({queryKey: userKeys.lists()})

      const previousEvents = queryClient.getQueryData<Event[]>(userKeys.lists())
      const tempItem = {
        ...newItem,
        id: Date.now(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      console.log(tempItem)

      queryClient.setQueriesData(
        {queryKey: userKeys.lists(), exact: false},
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: [tempItem, ...oldData.data],
            total: oldData.total + 1
          }
        }
      )
      return {previousEvents, tempItem}
    }
  })

  const update = useMutation<User, ApiError, UpdateData, UpdateContext>({
    mutationFn: ({id, ...data}: UpdateData) => api.update(id, data),
    onMutate: async ({id, ...updateData}): Promise<UpdateContext> => {
      await queryClient.cancelQueries({queryKey: userKeys.detail(id)})
      await queryClient.cancelQueries({queryKey: userKeys.lists()})

      const previousItem = queryClient.getQueryData<Event>(userKeys.detail(id))
      const previousLists = queryClient.getQueryData<Event[]>(userKeys.lists())

      queryClient.setQueryData(userKeys.detail(id), (old: User | undefined) => {
        if (!old) return old
        return {
          ...old,
          ...updateData,
          updatedAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          _isOptimistic: true
        }
      })

      queryClient.setQueriesData(
        {queryKey: userKeys.lists(), exact: false},
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.map((item: User) =>
              item.id === id
                ? {
                  ...item,
                  ...updateData,
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                  _isOptimistic: true
                }
                : item
            )
          }
        }
      )
      return {previousItem, previousLists, id}
    },
    onError: (error, variables, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(userKeys.lists(), context.previousLists)
      }
      if (context?.previousItem) {
        queryClient.setQueryData(userKeys.detail(context.id), context.previousItem)
      }

      toast.error('Error al actualizar el usuario', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: async (data, {id}) => {
      queryClient.invalidateQueries({queryKey: userKeys.lists()})

      toast.success('Usuario actualizado', {
        position: 'top-right',
      })
    }
  })

  const destroy = useMutation<void, ApiError, string, DeleteEventContext>({
    mutationFn: (id: number | string) => api.delete(id),
    onMutate: async (id): Promise<DeleteEventContext> => {
      await queryClient.cancelQueries({queryKey: userKeys.lists()})

      const previousLists = queryClient.getQueryData<User[]>(userKeys.lists())
      const previousItem = queryClient.getQueryData<User>(userKeys.detail(id))

      queryClient.setQueriesData(
        {queryKey: userKeys.lists(), exact: false},
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.filter((item: User) => item.id !== id),
            total: oldData.total - 1
          }
        }
      )

      return {previousLists, previousItem, id}
    },
    onError: (error, variables, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(userKeys.lists(), context.previousItem)
      }


      toast.error('Error al eliminar usuario', {
        position: 'top-right',
        description: error.message,
      })
    },

    onSuccess: async (data, id) => {
      queryClient.removeQueries({queryKey: userKeys.detail(id)})
      toast.success('Usuario eliminado con éxito.', {
        position: 'top-right',
      })
    }
  })


  return {
    create,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  }
};