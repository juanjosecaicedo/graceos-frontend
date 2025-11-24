import { servicesApi } from "@/modules/services/api-client/services"
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { Service, CreateData, Root, UpdateData } from "@/modules/services/types";
import { toast } from "sonner";

type CreateContext = {
  previousLists: unknown
  tempItem: Service
}

type UpdateContext = {
  previousItem: unknown
  previousLists: unknown
  id: string | number
}

type DeleteContext = UpdateContext


export const useServicesMutations = () => {
  const queryClient = useQueryClient();

  const create = useMutation<{ data: Service }, ApiError, CreateData, CreateContext>({
    mutationFn: (data) => servicesApi.create(data),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: ['services'] })
      const previousLists = queryClient.getQueryData<Root>(['services', 'index'])
      const tempItem: any = {
        ...newItem,
        id: Date.now(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      queryClient.setQueriesData(
        { queryKey: ['services', 'index'], exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: [tempItem, ...oldData.data],
            total: (oldData.total ?? 0) + 1
          }
        }
      )

      return { previousLists, tempItem }
    },
    onError: (error, newItem, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['services', 'index'], context?.previousLists)
      }
      toast.error('Error al crear el servicio', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (data, newItem) => {
      toast.success('Gasto creado correctamente', {
        description: `Nombre: ${newItem.name}`,
        position: 'top-right',
      })

      queryClient.invalidateQueries({ queryKey: ['expenses'] })
    },
  })

  const update = useMutation<{ data: Service }, ApiError, UpdateData, UpdateContext>({
    mutationFn: ({ id, ...data }: UpdateData) => servicesApi.update(id, data),
    onMutate: async ({ id, ...data }: UpdateData): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: ['services'] })

      const previousItem = queryClient.getQueryData<Service>(['services', id])
      const previousLists = queryClient.getQueryData<Root>(['expenses', 'index'])

      queryClient.setQueriesData(
        { queryKey: ['services', 'index'], exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.map((item: Service) =>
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
      return { previousItem, previousLists, id: id! }
    },
    onError: (error, newItem, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['services', 'index'], context?.previousLists)
      }
      toast.error('Error al actualizar el servicio', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (data, newItem) => {
      toast.success('Ingreso actualizado correctamente', {
        description: `Nombre: ${newItem.name ?? ''}`,
        position: 'top-right',
      })
      queryClient.invalidateQueries({ queryKey: ['expenses'] })
    },
  })

  const destroy = useMutation<void, ApiError, number | string, DeleteContext>({
    mutationFn: (id) => servicesApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: ['services'] })
      const previousLists = queryClient.getQueryData<Root>(['services', 'index'])
      const previousItem = queryClient.getQueryData<Service>(['services', id])

      queryClient.setQueriesData(
        { queryKey: ['services', 'index'], exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.filter((item: Service) => item.id !== id),
            total: (oldData.total ?? 1) - 1
          }
        }
      )
      return { previousLists, previousItem, id }
    },
    onError: (error, id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['services', 'index'], context?.previousLists)
      }
      toast.error('Error al eliminar el servicio', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (data, id) => {
      queryClient.removeQueries({ queryKey: ['services', id] })
      toast.success('Servicio eliminado correctamente', {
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
