import {useMutation, useQueryClient} from "@tanstack/react-query";
import {commercialUsersApi} from "@/modules/commercial-users/api-client/commercial-users";
import {ApiError} from "@/types/Api";
import {CommercialUser, CreateData, DataResponse, Root, UpdateData} from "@/modules/commercial-users/types/commercial-users";
import {toast} from "sonner";

type CreateContext = {
  previousLists: unknown
  tempItem: CommercialUser
}

type UpdateContext = {
  previousItem: unknown
  previousLists: unknown
  id: string | number
}

type DeleteContext = UpdateContext

export const useCommercialUsersMutations = () => {
  const queryClient = useQueryClient();

  const create = useMutation<DataResponse, ApiError, CreateData, CreateContext>({
    mutationFn: (data) => commercialUsersApi.create(data),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({queryKey: ['commercial-users']})
      const previousLists = queryClient.getQueryData<Root>(['commercial-users', 'list'])
      const tempItem: any = {
        ...newItem,
        id: Date.now(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      queryClient.setQueriesData(
        {queryKey: ['commercial-users', 'list'], exact: false},
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: [tempItem, ...oldData.data],
            total: (oldData.total ?? 0) + 1
          }
        }
      )

      return {previousLists, tempItem}
    },
    onError: (error, newItem, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['commercial-users', 'list'], context?.previousLists)
      }
      toast.error('Error al crear el usuario comercial', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (data, newItem) => {
      toast.success('Usuario comercial creado correctamente', {
        description: `Nombre: ${newItem.name}`,
        position: 'top-right',
      })
    },
  })

  const update = useMutation<DataResponse, ApiError, UpdateData, UpdateContext>({
    mutationFn: ({id, ...data}: UpdateData) => commercialUsersApi.update(id, data),
    onMutate: async ({id, ...data}: UpdateData): Promise<UpdateContext> => {
      await queryClient.cancelQueries({queryKey: ['commercial-users']})

      const previousItem = queryClient.getQueryData<CommercialUser>(['commercial-users', id])
      const previousLists = queryClient.getQueryData<Root>(['commercial-users', 'list'])

      queryClient.setQueriesData(
        {queryKey: ['commercial-users', 'list'], exact: false},
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.map((item: CommercialUser) =>
              item.id === id
                ? {
                  ...item,
                  ...data,
                  updatedAt: new Date().toISOString(),
                  _isOptimistic: true
                }
                : item
            )
          }
        }
      )
      return {previousItem, previousLists, id: id!}
    },
    onError: (error, newItem, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['commercial-users', 'list'], context?.previousLists)
      }
      toast.error('Error al actualizar el usuario comercial', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (data, newItem) => {
      toast.success('Usuario comercial actualizado correctamente', {
        description: `Nombre: ${newItem.name ?? ''}`,
        position: 'top-right',
      })
    },
  })

  const destroy = useMutation<void, ApiError, number | string, DeleteContext>({
    mutationFn: (id) => commercialUsersApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({queryKey: ['commercial-users']})
      const previousLists = queryClient.getQueryData<Root>(['commercial-users', 'list'])
      const previousItem = queryClient.getQueryData<CommercialUser>(['commercial-users', id])

      queryClient.setQueriesData(
        {queryKey: ['commercial-users', 'list'], exact: false},
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.filter((item: CommercialUser) => item.id !== id),
            total: (oldData.total ?? 1) - 1
          }
        }
      )
      return {previousLists, previousItem, id}
    },
    onError: (error, id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['commercial-users', 'list'], context?.previousLists)
      }
      toast.error('Error al eliminar el usuario comercial', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (data, id) => {
      queryClient.removeQueries({queryKey: ['commercial-users', id]})
      toast.success('Usuario comercial eliminado correctamente', {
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
}
