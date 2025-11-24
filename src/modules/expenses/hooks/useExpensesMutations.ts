
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ExpensesApi } from "@/modules/expenses/api-client/expenses";
import { ApiError } from "@/types/Api";
import { Expense, CreateData, ExpensesRoot as Root, UpdateData } from "@/modules/expenses/types/expenses";
import { toast } from "sonner";

type CreateContext = {
  previousLists: unknown
  tempItem: Expense
}

type UpdateContext = {
  previousItem: unknown
  previousLists: unknown
  id: string | number
}

type DeleteContext = UpdateContext


export const useExpensesMutations = () => {
  const queryClient = useQueryClient();

  const create = useMutation<{ data: Expense }, ApiError, CreateData, CreateContext>({
    mutationFn: (data) => ExpensesApi.create(data),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: ['expenses'] })
      const previousLists = queryClient.getQueryData<Root>(['expenses', 'index'])
      const tempItem: any = {
        ...newItem,
        id: Date.now(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      queryClient.setQueriesData(
        { queryKey: ['expenses', 'index'], exact: false },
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
        queryClient.setQueryData(['expenses', 'index'], context?.previousLists)
      }
      toast.error('Error al crear el gasto', {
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

  const update = useMutation<{ data: Expense }, ApiError, UpdateData, UpdateContext>({
    mutationFn: ({ id, ...data }: UpdateData) => ExpensesApi.update(id, data),
    onMutate: async ({ id, ...data }: UpdateData): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: ['expenses'] })

      const previousItem = queryClient.getQueryData<Expense>(['expenses', id])
      const previousLists = queryClient.getQueryData<Root>(['expenses', 'index'])

      queryClient.setQueriesData(
        { queryKey: ['expenses', 'index'], exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.map((item: Expense) =>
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
      queryClient.invalidateQueries({ queryKey: ['expenses'] })
    },
  })

  const destroy = useMutation<void, ApiError, number | string, DeleteContext>({
    mutationFn: (id) => ExpensesApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: ['expenses'] })
      const previousLists = queryClient.getQueryData<Root>(['expenses', 'index'])
      const previousItem = queryClient.getQueryData<Expense>(['expenses', id])

      queryClient.setQueriesData(
        { queryKey: ['expenses', 'index'], exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.filter((item: Expense) => item.id !== id),
            total: (oldData.total ?? 1) - 1
          }
        }
      )
      return { previousLists, previousItem, id }
    },
    onError: (error, id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['expenses', 'index'], context?.previousLists)
      }
      toast.error('Error al eliminar el gasto', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (data, id) => {
      queryClient.removeQueries({ queryKey: ['expenses', id] })
      toast.success('Gasto eliminado correctamente', {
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
