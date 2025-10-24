
import {useQueryClient, useMutation} from "@tanstack/react-query";
import {District, CreateData, UpdateData} from "@/types/districts"
import {ApiError} from "@/types/Api";
import {districtKeys} from "@/lib/cache/districts-keys";
import {toast} from "sonner"
import {districtsApi} from "@/lib/api/districts";

type CreateDistrictContext = {
  previousEvents: unknown
  tempItem: District
}

type UpdateContext = {
  previousItem: unknown
  previousLists: unknown
  id: string | number
}

type DeleteContext = UpdateContext

export const useDistrictsMutations = () => {
  const queryClient = useQueryClient();

  const create = useMutation<District, ApiError, CreateData, CreateDistrictContext>({
    mutationFn: (data: CreateData) => districtsApi.create(data),
    onMutate: async (newItem): Promise<CreateDistrictContext> => {
      await queryClient.cancelQueries({queryKey: districtKeys.lists()})

      const previousEvents = queryClient.getQueryData<District[]>(districtKeys.lists())
      const tempItem = {
        ...newItem,
        id: Date.now(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      queryClient.setQueriesData(
        {queryKey: districtKeys.lists(), exact: false},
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
    },
    onSuccess: async () => {
     await queryClient.invalidateQueries({queryKey: districtKeys.lists()})
    }
  })

  const update = useMutation<District, ApiError, UpdateData, UpdateContext>({
    mutationFn: ({id, ...data}: UpdateData) => districtsApi.update(id, data),
    onMutate: async ({id, ...updateData}): Promise<UpdateContext> => {
      await queryClient.cancelQueries({queryKey: districtKeys.detail(id)})
      await queryClient.cancelQueries({queryKey: districtKeys.lists()})

      const previousItem = queryClient.getQueryData<District>(districtKeys.detail(id))
      const previousLists = queryClient.getQueryData<District[]>(districtKeys.lists())

      queryClient.setQueryData(districtKeys.detail(id), (old: District | undefined) => {
        if (!old) return old
        return {
          ...old,
          ...updateData,
          updatedAt: new Date().toISOString(),
          _isOptimistic: true
        }
      })

      queryClient.setQueriesData(
        {queryKey: districtKeys.lists(), exact: false},
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.map((item: District) =>
              item.id === id
                ? {
                  ...item,
                  ...updateData,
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
        queryClient.setQueryData(districtKeys.lists(), context.previousLists)
      }
      if (context?.previousItem) {
        queryClient.setQueryData(districtKeys.detail(context.id), context.previousItem)
      }

      toast.error('Error al actualizar el distrito', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: async (data, {id}) => {
      queryClient.invalidateQueries({queryKey: districtKeys.lists()})

      toast.success('Distrito actualizado', {
        position: 'top-right',
      })
    }
  })

  const destroy = useMutation<void, ApiError, string | number, DeleteContext>({
    mutationFn: (id: number | string) => districtsApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({queryKey: districtKeys.lists()})

      const previousLists = queryClient.getQueryData<District[]>(districtKeys.lists())
      const previousItem = queryClient.getQueryData<District>(districtKeys.detail(id))

      queryClient.setQueriesData(
        {queryKey: districtKeys.lists(), exact: false},
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.filter((item: District) => item.id !== id),
            total: oldData.total - 1
          }
        }
      )

      return {previousLists, previousItem, id}
    },
    onError: (error, variables, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(districtKeys.lists(), context.previousLists)
      }

      toast.error('Error al eliminar distrito', {
        position: 'top-right',
        description: error.message,
      })
    },

    onSuccess: async (data, id) => {
      queryClient.removeQueries({queryKey: districtKeys.detail(id)})
      await queryClient.invalidateQueries({queryKey: districtKeys.lists()})

      toast.success('Distrito eliminado', {
        position: 'top-right',
        description: 'El distrito ha sido eliminado.',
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