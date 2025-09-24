import { useMutation, useQueryClient, UseMutationOptions, MutationFunctionContext } from '@tanstack/react-query'
import {CreateInventoryData, InventoryFilters, InventoryItem, UpdateInventoryData} from "@/types/InventoryItem";
import {inventoryApi} from "@/lib/api/inventory";
import {ApiError} from "@/types/Api";
import {inventoryKeys} from "@/lib/cache/inventory-keys";
import {toast} from "@/hooks/use-toast";

type CreateInventoryContext = {
  previousInventory: unknown
  tempItem: InventoryItem
}

type UpdateInventoryContext = {
  previousItem: unknown
  previousLists: unknown
  id: string
}

type DeleteInventoryContext = {
  previousLists: unknown
  previousItem: unknown
  id: string
}

export const useInventoryMutations = () => {
  const queryClient = useQueryClient()

  // Crear nuevo artículo
  const createInventory = useMutation<InventoryItem, ApiError, CreateInventoryData, CreateInventoryContext>({
    mutationFn: (data: CreateInventoryData) => inventoryApi.createInventoryItem(data),

    onMutate: async (newItem): Promise<CreateInventoryContext> => {
      // Cancelar queries pendientes para evitar conflictos
      await queryClient.cancelQueries({ queryKey: inventoryKeys.lists() })

      // Snapshot del estado anterior para rollback
      const previousInventory = queryClient.getQueryData(inventoryKeys.lists())

      // Crear ítem temporal para UI optimista
      // @ts-ignore
      const tempItem: InventoryItem = {
        id: `temp-${Date.now()}`,
        ...newItem,
        total: newItem.acquisitionValue * newItem.quantity,
        responsible: 'Pendiente...', // Se actualizará con datos reales
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        _isOptimistic: true
      }

      // Actualizar todas las listas de inventario optimísticamente
      queryClient.setQueriesData(
        { queryKey: inventoryKeys.lists(), exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: [tempItem, ...oldData.data],
            total: oldData.total + 1
          }
        }
      )

      return { previousInventory, tempItem }
    },

    onError: (error, variables, context) => {
      // Rollback en caso de error
      if (context?.previousInventory) {
        queryClient.setQueryData(inventoryKeys.lists(), context.previousInventory)
      }

      toast({
        title: 'Error al crear artículo',
        description: error.message,
        variant: 'destructive',
      })
    },

    onSuccess: async (data, variables) => {
      // Invalidar y actualizar cache relacionado
      await queryClient.invalidateQueries({ queryKey: inventoryKeys.lists() })
      await queryClient.invalidateQueries({ queryKey: inventoryKeys.statistics() })

      // Setear el nuevo artículo en el cache de detalles
      queryClient.setQueryData(inventoryKeys.detail(data.id), data)

      // Invalidar códigos generados para esa categoría
      await queryClient.invalidateQueries({
        queryKey: inventoryKeys.code(variables.category)
      })

      toast({
        title: 'Artículo creado',
        description: `${data.name} ha sido agregado al inventario`,
      })
    },

    meta: {
      successMessage: 'Artículo creado exitosamente',
      errorMessage: 'Error al crear artículo',
    }
  })

  const updateInventory = useMutation<InventoryItem, ApiError, UpdateInventoryData, UpdateInventoryContext>({
    mutationFn: ({ id, ...data }: UpdateInventoryData) =>
      inventoryApi.updateInventoryItem(id, data),

    onMutate: async ({ id, ...updateData }): Promise<UpdateInventoryContext> => {
      await queryClient.cancelQueries({ queryKey: inventoryKeys.detail(id) })
      await queryClient.cancelQueries({ queryKey: inventoryKeys.lists() })

      // Snapshot para rollback
      const previousItem = queryClient.getQueryData(inventoryKeys.detail(id))
      const previousLists = queryClient.getQueryData(inventoryKeys.lists())

      // Update optimista del detalle
      queryClient.setQueryData(inventoryKeys.detail(id), (old: InventoryItem | undefined) => {
        if (!old) return old
        return {
          ...old,
          ...updateData,
          total: (updateData.acquisitionValue || old.acquisitionValue) *
            (updateData.quantity || old.quantity),
          updatedAt: new Date().toISOString(),
          _isOptimistic: true
        }
      })

      // Update optimista de las listas
      queryClient.setQueriesData(
        { queryKey: inventoryKeys.lists(), exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.map((item: InventoryItem) =>
              item.id === id
                ? {
                  ...item,
                  ...updateData,
                  total: (updateData.acquisitionValue || item.acquisitionValue) *
                    (updateData.quantity || item.quantity),
                  _isOptimistic: true
                }
                : item
            )
          }
        }
      )

      return { previousItem, previousLists, id }
    },

    onError: (error, variables, context) => {
      // Rollback
      if (context?.previousItem) {
        queryClient.setQueryData(inventoryKeys.detail(variables.id), context.previousItem)
      }

      if (context?.previousLists) {
        queryClient.setQueryData(inventoryKeys.lists(), context.previousLists)
      }

      toast({
        title: 'Error al actualizar artículo',
        description: error.message,
        variant: 'destructive',
      })
    },

    onSuccess: async (data, { id }) => {
      // Actualizar cache con datos reales del servidor
      queryClient.setQueryData(inventoryKeys.detail(id), data)

      // Actualizar listas
      queryClient.setQueriesData(
        { queryKey: inventoryKeys.lists(), exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.map((item: InventoryItem) =>
              item.id === id ? data : item
            )
          }
        }
      )

      // Invalidar estadísticas si cambió algo relevante
      await queryClient.invalidateQueries({ queryKey: inventoryKeys.statistics() })

      toast({
        title: 'Artículo actualizado',
        description: `${data.name} ha sido actualizado`,
      })
    }
  })

  // Eliminar artículo
  const deleteInventory = useMutation<void, ApiError, string, DeleteInventoryContext>({
    mutationFn: (id: string) => inventoryApi.deleteInventoryItem(id),

    onMutate: async (id): Promise<DeleteInventoryContext> => {
      await queryClient.cancelQueries({ queryKey: inventoryKeys.lists() })

      // Snapshot para rollback
      const previousLists = queryClient.getQueryData(inventoryKeys.lists())
      const previousItem = queryClient.getQueryData(inventoryKeys.detail(id))

      // Remover optimísticamente de las listas
      queryClient.setQueriesData(
        { queryKey: inventoryKeys.lists(), exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.filter((item: InventoryItem) => item.id !== id),
            total: oldData.total - 1
          }
        }
      )

      return { previousLists, previousItem, id }
    },

    onError: (error, variables, context) => {
      // Rollback
      if (context?.previousLists) {
        queryClient.setQueryData(inventoryKeys.lists(), context.previousLists)
      }

      toast({
        title: 'Error al eliminar artículo',
        description: error.message,
        variant: 'destructive',
      })
    },

    onSuccess: async (data, id) => {
      // Remover del cache de detalles
      queryClient.removeQueries({ queryKey: inventoryKeys.detail(id) })

      // Invalidar estadísticas
      await queryClient.invalidateQueries({ queryKey: inventoryKeys.statistics() })

      toast({
        title: 'Artículo eliminado',
        description: 'El artículo ha sido eliminado del inventario',
      })
    }
  })

  // Exportar inventario
  const exportInventory = useMutation<Blob, ApiError, { format: 'csv' | 'excel', filters?: InventoryFilters }>({
    mutationFn: ({ format, filters }) => inventoryApi.exportInventory(format, filters),

    onSuccess: (blob, { format }) => {
      // Crear descarga automática
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `inventario-${new Date().toISOString().split('T')[0]}.${format === 'csv' ? 'csv' : 'xlsx'}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)

      toast({
        title: 'Exportación completada',
        description: `El archivo ${format.toUpperCase()} ha sido descargado`,
      })
    },

    onError: (error) => {
      toast({
        title: 'Error al exportar',
        description: error.message,
        variant: 'destructive',
      })
    }
  })

  return {
    // Mutations
    createInventory,
    updateInventory,
    deleteInventory,
    exportInventory,

    // Estados combinados
    isLoading: createInventory.isPending || updateInventory.isPending ||
      deleteInventory.isPending || exportInventory.isPending,

    // Funciones utilitarias
    resetErrors: () => {
      createInventory.reset()
      updateInventory.reset()
      deleteInventory.reset()
      exportInventory.reset()
    },

    // Funciones de invalidación manual
    invalidateInventory: () => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all })
    },

    invalidateStatistics: () => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.statistics() })
    }
  }
}
