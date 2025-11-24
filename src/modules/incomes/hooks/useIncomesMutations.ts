
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { IncomesApi } from "@/modules/incomes/api-client/incomes";
import { ApiError } from "@/types/Api";
import { Income, CreateData, IncomesRoot as Root, UpdateData } from "@/modules/incomes/types/incomes";
import { toast } from "sonner";
import { IncomeMultipleFormData } from "@/modules/incomes/validations";

type CreateContext = {
  previousLists: unknown
  tempItem: Income
}

type UpdateContext = {
  previousItem: unknown
  previousLists: unknown
  id: string | number
}

type DeleteContext = UpdateContext

type CreateMultipleContext = {
  previousLists: unknown
}

export const useIncomesMutations = () => {
  const queryClient = useQueryClient();

  const create = useMutation<{ data: Income }, ApiError, CreateData, CreateContext>({
    mutationFn: (data) => IncomesApi.create(data),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: ['incomes'] })
      const previousLists = queryClient.getQueryData<Root>(['incomes', 'index'])
      const tempItem: any = {
        ...newItem,
        id: Date.now(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      queryClient.setQueriesData(
        { queryKey: ['incomes', 'index'], exact: false },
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
        queryClient.setQueryData(['incomes', 'index'], context?.previousLists)
      }
      toast.error('Error al crear el ingreso', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (data, newItem) => {
      toast.success('Ingreso creado correctamente', {
        description: `Nombre: ${newItem.name}`,
        position: 'top-right',
      })

      queryClient.invalidateQueries({ queryKey: ['incomes'] })
    },
  })

  const createMultiple = useMutation<{ data: Income[] }, ApiError, IncomeMultipleFormData, CreateMultipleContext>({
    mutationFn: (data) => IncomesApi.createMultiple(data),
    onMutate: async (newData): Promise<CreateMultipleContext> => {
      await queryClient.cancelQueries({ queryKey: ['incomes'] })
      const previousLists = queryClient.getQueryData<Root>(['incomes', 'index'])

      return { previousLists }
    },
    onError: (error, newData, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['incomes', 'index'], context?.previousLists)
      }
      toast.error('Error al crear los ingresos', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (data, newData) => {
      toast.success('Ingresos creados correctamente', {
        description: `Se crearon ${data.data.length} ingresos`,
        position: 'top-right',
      })

      queryClient.invalidateQueries({ queryKey: ['incomes'] })
    },
  })

  const update = useMutation<{ data: Income }, ApiError, UpdateData, UpdateContext>({
    mutationFn: ({ id, ...data }: UpdateData) => IncomesApi.update(id, data),
    onMutate: async ({ id, ...data }: UpdateData): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: ['incomes'] })

      const previousItem = queryClient.getQueryData<Income>(['incomes', id])
      const previousLists = queryClient.getQueryData<Root>(['incomes', 'index'])

      queryClient.setQueriesData(
        { queryKey: ['incomes', 'index'], exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.map((item: Income) =>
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
        queryClient.setQueryData(['incomes'], context?.previousLists)
      }
      toast.error('Error al actualizar el ingreso', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (data, newItem) => {
      toast.success('Ingreso actualizado correctamente', {
        description: `Nombre: ${newItem.name ?? ''}`,
        position: 'top-right',
      })
      queryClient.invalidateQueries({ queryKey: ['incomes'] })
    },
  })

  const destroy = useMutation<void, ApiError, number | string, DeleteContext>({
    mutationFn: (id) => IncomesApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: ['incomes'] })
      const previousLists = queryClient.getQueryData<Root>(['incomes', 'index'])
      const previousItem = queryClient.getQueryData<Income>(['incomes', id])

      queryClient.setQueriesData(
        { queryKey: ['incomes', 'index'], exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.filter((item: Income) => item.id !== id),
            total: (oldData.total ?? 1) - 1
          }
        }
      )
      return { previousLists, previousItem, id }
    },
    onError: (error, id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['incomes', 'index'], context?.previousLists)
      }
      toast.error('Error al eliminar el ingreso', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (data, id) => {
      queryClient.removeQueries({ queryKey: ['incomes', id] })
      toast.success('Ingreso eliminado correctamente', {
        position: 'top-right',
      })
    }
  })

  return {
    create,
    createMultiple,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending || createMultiple.isPending,
  }
}
