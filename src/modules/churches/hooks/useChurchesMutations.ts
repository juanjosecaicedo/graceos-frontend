import { ChurchApi } from "@/modules/churches/api-client/church";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { ChurchResource, ChurchesCollection, CreateData, UpdateData } from "@/modules/churches/types";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";
import { churchKeys } from "@/modules/churches/types/church-keys";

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
  const { t } = useTranslation();

  const create = useMutation<{ data: ChurchResource }, ApiError, CreateData, CreateContext>({
    mutationFn: (data) => ChurchApi.create(data),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: churchKeys.all })
      const previousLists = queryClient.getQueryData<ChurchesCollection>(churchKeys.lists())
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
        { queryKey: churchKeys.lists(), exact: false },
        (oldData: ChurchesCollection | undefined) => {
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
        queryClient.setQueryData(churchKeys.lists(), context.previousLists)
      }
      toast.error(t("churches.messages.create_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("churches.messages.create_success"), {
        description: t("churches.messages.name_desc", { name: newItem.name }),
        position: 'top-right',
      })
      queryClient.invalidateQueries({ queryKey: churchKeys.all })
    },
  })

  const update = useMutation<{ data: ChurchResource }, ApiError, UpdateData, UpdateContext>({
    mutationFn: ({ id, ...data }: UpdateData) => ChurchApi.update(id, data),
    onMutate: async ({ id, ...data }: UpdateData): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: churchKeys.all })

      const previousItem = queryClient.getQueryData<ChurchResource>(churchKeys.detail(id!))
      const previousLists = queryClient.getQueryData<ChurchesCollection>(churchKeys.lists())

      queryClient.setQueriesData(
        { queryKey: churchKeys.lists(), exact: false },
        (oldData: ChurchesCollection | undefined) => {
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
        queryClient.setQueryData(churchKeys.lists(), context.previousLists)
      }
      toast.error(t("churches.messages.update_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("churches.messages.update_success"), {
        description: t("churches.messages.name_desc", { name: newItem.name ?? '' }),
        position: 'top-right',
      })
      queryClient.invalidateQueries({ queryKey: churchKeys.all })
    },
  })

  const destroy = useMutation<void, ApiError, number | string, DeleteContext>({
    mutationFn: (id) => ChurchApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: churchKeys.all })
      const previousLists = queryClient.getQueryData<ChurchesCollection>(churchKeys.lists())
      const previousItem = queryClient.getQueryData<ChurchResource>(churchKeys.detail(id))

      queryClient.setQueriesData(
        { queryKey: churchKeys.lists(), exact: false },
        (oldData: ChurchesCollection | undefined) => {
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
        queryClient.setQueryData(churchKeys.lists(), context.previousLists)
      }
      const reasons = (error.details as { reasons?: string[] } | undefined)?.reasons
      const description = Array.isArray(reasons) && reasons.length > 0
        ? reasons.join(' • ')
        : error.message
      toast.error(t("churches.messages.delete_error"), {
        position: 'top-right',
        description,
      })
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: churchKeys.detail(id) })
      toast.success(t("churches.messages.delete_success"), {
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
