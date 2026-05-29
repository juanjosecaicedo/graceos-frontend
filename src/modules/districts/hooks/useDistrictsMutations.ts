import { districtsApi } from "@/modules/districts/api-client/districts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { DistrictResource, DistrictsCollection, CreateData, UpdateData } from "@/modules/districts/types";
import { toast } from "sonner";

type CreateContext = {
  previousLists: unknown
  tempItem: DistrictResource
}

type UpdateContext = {
  previousItem: unknown
  previousLists: unknown
  id: string | number
}

type DeleteContext = UpdateContext

export const useDistrictsMutations = () => {
  const queryClient = useQueryClient();

  const create = useMutation<{ data: DistrictResource }, ApiError, CreateData, CreateContext>({
    mutationFn: (data) => districtsApi.create(data),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: ['districts'] })
      const previousLists = queryClient.getQueryData<DistrictsCollection>(['districts', 'index'])
      const tempItem: DistrictResource = {
        id: String(Date.now()),
        type: 'districts',
        attributes: {
          ...newItem,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
      }

      queryClient.setQueriesData(
        { queryKey: ['districts', 'index'], exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: [tempItem, ...oldData.data],
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 0) + 1 }
          }
        }
      )

      return { previousLists, tempItem }
    },
    onError: (error, _newItem, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['districts', 'index'], context.previousLists)
      }
      toast.error('Error al crear el distrito', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (_data, newItem) => {
      toast.success('Distrito creado correctamente', {
        description: `Nombre: ${newItem.name}`,
        position: 'top-right',
      })
      queryClient.invalidateQueries({ queryKey: ['districts'] })
    },
  })

  const update = useMutation<{ data: DistrictResource }, ApiError, UpdateData, UpdateContext>({
    mutationFn: ({ id, ...data }: UpdateData) => districtsApi.update(id, data),
    onMutate: async ({ id, ...data }: UpdateData): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: ['districts'] })

      const previousItem = queryClient.getQueryData<DistrictResource>(['districts', id])
      const previousLists = queryClient.getQueryData<DistrictsCollection>(['districts', 'index'])

      queryClient.setQueriesData(
        { queryKey: ['districts', 'index'], exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.map((item: DistrictResource) =>
              item.id === String(id)
                ? {
                    ...item,
                    attributes: {
                      ...item.attributes,
                      ...data,
                      updated_at: new Date().toISOString(),
                    }
                  }
                : item
            )
          }
        }
      )
      return { previousItem, previousLists, id: id! }
    },
    onError: (error, _newItem, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['districts', 'index'], context.previousLists)
      }
      toast.error('Error al actualizar el distrito', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (_data, newItem) => {
      toast.success('Distrito actualizado correctamente', {
        description: `Nombre: ${newItem.name ?? ''}`,
        position: 'top-right',
      })
      queryClient.invalidateQueries({ queryKey: ['districts'] })
    },
  })

  const destroy = useMutation<void, ApiError, number | string, DeleteContext>({
    mutationFn: (id) => districtsApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: ['districts'] })
      const previousLists = queryClient.getQueryData<DistrictsCollection>(['districts', 'index'])
      const previousItem = queryClient.getQueryData<DistrictResource>(['districts', id])

      queryClient.setQueriesData(
        { queryKey: ['districts', 'index'], exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.filter((item: DistrictResource) => item.id !== String(id)),
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 1) - 1 }
          }
        }
      )
      return { previousLists, previousItem, id }
    },
    onError: (error, _id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['districts', 'index'], context.previousLists)
      }
      toast.error('Error al eliminar el distrito', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ['districts', id] })
      toast.success('Distrito eliminado correctamente', {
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
