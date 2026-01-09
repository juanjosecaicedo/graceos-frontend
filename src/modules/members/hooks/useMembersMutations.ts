import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MembersApi } from "@/modules/members/api-client/members";
import { ApiError } from "@/types/Api";
import { Member, CreateData, MembersRoot as Root, UpdateData } from "@/modules/members/types/members";
import { toast } from "sonner";

type CreateContext = {
  previousLists: unknown
  tempItem: Member
}

type UpdateContext = {
  previousItem: unknown
  previousLists: unknown
  id: string | number
}

type DeleteContext = UpdateContext

export const useMembersMutations = () => {
  const queryClient = useQueryClient();

  const create = useMutation<{ data: Member }, ApiError, CreateData, CreateContext>({
    mutationFn: (data) => MembersApi.create(data),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: ['members'] })
      const previousLists = queryClient.getQueryData<Root>(['members', 'index'])
      const tempItem: any = {
        ...newItem,
        id: Date.now(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      queryClient.setQueriesData(
        { queryKey: ['members', 'index'], exact: false },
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
        queryClient.setQueryData(['members', 'index'], context?.previousLists)
      }
      toast.error('Error al crear el miembro', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (data, newItem) => {
      toast.success('Miembro creado correctamente', {
        description: `Nombre: ${newItem.firstName} ${newItem.lastName}`,
        position: 'top-right',
      })

      queryClient.invalidateQueries({ queryKey: ['members'] })
    },
  })

  const update = useMutation<{ data: Member }, ApiError, UpdateData, UpdateContext>({
    mutationFn: ({ id, ...data }: UpdateData) => MembersApi.update(id, data),
    onMutate: async ({ id, ...data }: UpdateData): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: ['members'] })

      const previousItem = queryClient.getQueryData<Member>(['members', id])
      const previousLists = queryClient.getQueryData<Root>(['members', 'index'])

      queryClient.setQueriesData(
        { queryKey: ['members', 'index'], exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.map((item: Member) =>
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
        queryClient.setQueryData(['members', 'index'], context?.previousLists)
      }
      toast.error('Error al actualizar el miembro', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (data, newItem) => {
      toast.success('Miembro actualizado correctamente', {
        description: `Nombre: ${newItem.firstName ?? ''} ${newItem.lastName ?? ''}`,
        position: 'top-right',
      })
      queryClient.invalidateQueries({ queryKey: ['members'] })
    },
  })

  const destroy = useMutation<void, ApiError, number | string, DeleteContext>({
    mutationFn: (id) => MembersApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: ['members'] })
      const previousLists = queryClient.getQueryData<Root>(['members', 'index'])
      const previousItem = queryClient.getQueryData<Member>(['members', id])

      queryClient.setQueriesData(
        { queryKey: ['members', 'index'], exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.filter((item: Member) => item.id !== id),
            total: (oldData.total ?? 1) - 1
          }
        }
      )
      return { previousLists, previousItem, id }
    },
    onError: (error, id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['members', 'index'], context?.previousLists)
      }
      toast.error('Error al eliminar el miembro', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (data, id) => {
      queryClient.removeQueries({ queryKey: ['members', id] })
      queryClient.invalidateQueries({ queryKey: ['members'] })
      toast.success('Miembro eliminado correctamente', {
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
