
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { CommunicationTemplate, CreateData, UpdateData } from "@/types/communicationTemplates"
import { ApiError } from "@/types/Api";
import { communicationTemplatesKeys as keys } from "@/lib/cache/communication-templates-keys";
import { toast } from "sonner"
import { communicationTemplate as api } from "@/lib/api/communicationTemplate";

type CreateContext = {
  previousEvents: unknown
  tempItem: CommunicationTemplate
}

type UpdateContext = {
  previousItem: unknown
  previousLists: unknown
  id: string | number
}

type DeleteContext = UpdateContext

export const useCommunicationTemplateMutations = () => {
  const queryClient = useQueryClient();

  const create = useMutation<CommunicationTemplate, ApiError, CreateData, CreateContext>({
    mutationFn: (data: CreateData) => api.create(data),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: keys.lists() })

      const previousEvents = queryClient.getQueryData<CommunicationTemplate[]>(keys.lists())
      const tempItem = {
        ...newItem,
        id: Date.now(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      queryClient.setQueriesData(
        { queryKey: keys.lists(), exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: [tempItem, ...oldData.data],
            total: oldData.total + 1
          }
        }
      )
      return { previousEvents, tempItem }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: keys.lists() })
      toast.success('Plantilla creada', {
        position: 'top-right',
      })
    }
  })

  const update = useMutation<CommunicationTemplate, ApiError, UpdateData, UpdateContext>({
    mutationFn: ({ id, ...data }: UpdateData) => api.update(id, data),
    onMutate: async ({ id, ...updateData }): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: keys.detail(id) })
      await queryClient.cancelQueries({ queryKey: keys.lists() })

      const previousItem = queryClient.getQueryData<CommunicationTemplate>(keys.detail(id))
      const previousLists = queryClient.getQueryData<CommunicationTemplate[]>(keys.lists())

      queryClient.setQueryData(keys.detail(id), (old: CommunicationTemplate | undefined) => {
        if (!old) return old
        return {
          ...old,
          ...updateData,
          updatedAt: new Date().toISOString(),
          _isOptimistic: true
        }
      })

      queryClient.setQueriesData(
        { queryKey: keys.lists(), exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.map((item: CommunicationTemplate) =>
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
      return { previousItem, previousLists, id }
    },
    onError: (error, variables, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(keys.lists(), context.previousLists)
      }
      if (context?.previousItem) {
        queryClient.setQueryData(keys.detail(context.id), context.previousItem)
      }

      toast.error('Error al actualizar la plantilla', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: async (data, { id }) => {
      queryClient.invalidateQueries({ queryKey: keys.lists() })

      toast.success('Plantilla actualizada', {
        position: 'top-right',
      })
    }
  })

  const destroy = useMutation<void, ApiError, string | number, DeleteContext>({
    mutationFn: (id: number | string) => api.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: keys.lists() })

      const previousLists = queryClient.getQueryData<CommunicationTemplate[]>(keys.lists())
      const previousItem = queryClient.getQueryData<CommunicationTemplate>(keys.detail(id))

      queryClient.setQueriesData(
        { queryKey: keys.lists(), exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.filter((item: CommunicationTemplate) => item.id !== id),
            total: oldData.total - 1
          }
        }
      )

      return { previousLists, previousItem, id }
    },
    onError: (error, variables, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(keys.lists(), context.previousLists)
      }

      toast.error('Error al eliminar plantilla', {
        position: 'top-right',
        description: error.message,
      })
    },

    onSuccess: async (data, id) => {
      queryClient.removeQueries({ queryKey: keys.detail(id) })
      await queryClient.invalidateQueries({ queryKey: keys.lists() })

      toast.success('Plantilla eliminado', {
        position: 'top-right',
        description: 'La plantilla ha sido eliminado.',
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