import { ChurchApi } from "@/modules/churches/api-client/church";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { ChurchResource, ChurchesCollection, CreateData, UpdateData } from "@/modules/churches/types";
import { toast } from "sonner";

type CreateContext = {
  previousLists: unknown
  tempItem: ChurchResource
}

type UpdateContext = {
  previousItem: unknown
  previousLists: unknown
  id: string | number
}

type DeleteContext = UpdateContext

export const useChurchesMutations = () => {
  const queryClient = useQueryClient();

  const create = useMutation<{ data: ChurchResource }, ApiError, CreateData, CreateContext>({
    mutationFn: (data) => ChurchApi.create(data),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: ['churches'] })
      const previousLists = queryClient.getQueryData<ChurchesCollection>(['churches', 'index'])
      const tempItem: ChurchResource = {
        id: String(Date.now()),
        type: 'churches',
        attributes: {
          ...newItem,
          city: newItem.city ?? '',
          address: newItem.address ?? '',
          state: newItem.state ?? '',
          email: newItem.email ?? null,
          foundation_date: newItem.foundation_date ?? null,
          latitude: newItem.latitude ?? null,
          longitude: newItem.longitude ?? null,
          color: newItem.color ?? null,
          district_id: newItem.district_id ?? null,
          parent_id: newItem.parent_id ?? null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as ChurchResource['attributes']
      }

      queryClient.setQueriesData(
        { queryKey: ['churches', 'index'], exact: false },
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
        queryClient.setQueryData(['churches', 'index'], context.previousLists)
      }
      toast.error('Error al crear la iglesia', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (_data, newItem) => {
      toast.success('Iglesia creada correctamente', {
        description: `Nombre: ${newItem.name}`,
        position: 'top-right',
      })
      queryClient.invalidateQueries({ queryKey: ['churches'] })
    },
  })

  const update = useMutation<{ data: ChurchResource }, ApiError, UpdateData, UpdateContext>({
    mutationFn: ({ id, ...data }: UpdateData) => ChurchApi.update(id, data),
    onMutate: async ({ id, ...data }: UpdateData): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: ['churches'] })

      const previousItem = queryClient.getQueryData<ChurchResource>(['churches', id])
      const previousLists = queryClient.getQueryData<ChurchesCollection>(['churches', 'index'])

      queryClient.setQueriesData(
        { queryKey: ['churches', 'index'], exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.map((item: ChurchResource) =>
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
        queryClient.setQueryData(['churches', 'index'], context.previousLists)
      }
      toast.error('Error al actualizar la iglesia', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (_data, newItem) => {
      toast.success('Iglesia actualizada correctamente', {
        description: `Nombre: ${newItem.name ?? ''}`,
        position: 'top-right',
      })
      queryClient.invalidateQueries({ queryKey: ['churches'] })
    },
  })

  const destroy = useMutation<void, ApiError, number | string, DeleteContext>({
    mutationFn: (id) => ChurchApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: ['churches'] })
      const previousLists = queryClient.getQueryData<ChurchesCollection>(['churches', 'index'])
      const previousItem = queryClient.getQueryData<ChurchResource>(['churches', id])

      queryClient.setQueriesData(
        { queryKey: ['churches', 'index'], exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.filter((item: ChurchResource) => item.id !== String(id)),
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 1) - 1 }
          }
        }
      )
      return { previousLists, previousItem, id }
    },
    onError: (error, _id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['churches', 'index'], context.previousLists)
      }
      toast.error('Error al eliminar la iglesia', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ['churches', id] })
      toast.success('Iglesia eliminada correctamente', {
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
