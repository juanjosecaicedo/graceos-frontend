import { useMutation, useQueryClient, QueryKey } from "@tanstack/react-query";
import { MembersApi } from "@/modules/members/api-client/members";
import { ApiError } from "@/types/Api";
import { Member, CreateData, MembersRoot as Root, UpdateData } from "@/modules/members/types/members";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";

type CreateContext = {
  previousLists: [QueryKey, Root | undefined][] | undefined
  tempItem: Member
}

type UpdateContext = {
  previousItem: { data: Member } | undefined
  previousLists: [QueryKey, Root | undefined][] | undefined
  id: string | number
}

type DeleteContext = Omit<UpdateContext, 'previousItem'> & {
  previousItem: Member | undefined
}

export const useMembersMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation<{ data: Member }, ApiError, CreateData, CreateContext>({
    mutationFn: (data) => MembersApi.create(data),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: ['members'] })

      // Store all previous lists that match ['members', 'index']
      const previousLists = queryClient.getQueriesData<Root>({ queryKey: ['members', 'index'] }) as [QueryKey, Root | undefined][]

      const tempItem: any = {
        ...newItem,
        id: Date.now(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        _isOptimistic: true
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
      // Rollback all stored lists
      if (context?.previousLists) {
        context.previousLists.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data)
        })
      }
      toast.error(t("members.messages.create_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (data, newItem) => {
      toast.success(t("members.messages.create_success"), {
        description: t("members.messages.name_desc", { name: `${newItem.firstName} ${newItem.lastName}` }),
        position: 'top-right',
      })
      queryClient.invalidateQueries({ queryKey: ['members'] })
    },
  })

  const update = useMutation<{ data: Member }, ApiError, UpdateData, UpdateContext>({
    mutationFn: ({ id, ...data }: UpdateData) => MembersApi.update(id, data),
    onMutate: async ({ id, ...data }: UpdateData): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: ['members'] })

      const previousItem = queryClient.getQueryData<{ data: Member }>(['members', 'show', id])
      const previousLists = queryClient.getQueriesData<Root>({ queryKey: ['members', 'index'] }) as [QueryKey, Root | undefined][]

      queryClient.setQueriesData(
        { queryKey: ['members', 'index'], exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.map((item: Member) =>
              String(item.id) === String(id)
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

      // Also update the single member query if it exists
      if (previousItem) {
        queryClient.setQueryData(['members', 'show', id], (old: any) => ({
          ...old,
          data: { ...old.data, ...data, _isOptimistic: true }
        }))
      }

      return { previousItem, previousLists, id: id! }
    },
    onError: (error, newItem, context) => {
      if (context?.previousLists) {
        context.previousLists.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data)
        })
      }
      if (context?.previousItem) {
        queryClient.setQueryData(['members', 'show', context.id], context.previousItem)
      }
      toast.error(t("members.messages.update_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (data, newItem) => {
      toast.success(t("members.messages.update_success"), {
        description: t("members.messages.name_desc", { name: `${newItem.firstName ?? ''} ${newItem.lastName ?? ''}` }),
        position: 'top-right',
      })
      queryClient.invalidateQueries({ queryKey: ['members'] })
    },
  })

  const destroy = useMutation<void, ApiError, number | string, DeleteContext>({
    mutationFn: (id) => MembersApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: ['members'] })
      const previousLists = queryClient.getQueriesData<Root>({ queryKey: ['members', 'index'] }) as [QueryKey, Root | undefined][]
      const previousItem = queryClient.getQueryData<Member>(['members', 'show', id])

      queryClient.setQueriesData(
        { queryKey: ['members', 'index'], exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.filter((item: Member) => String(item.id) !== String(id)),
            total: (oldData.total ?? 1) - 1
          }
        }
      )
      return { previousLists, previousItem, id }
    },
    onError: (error, id, context) => {
      if (context?.previousLists) {
        context.previousLists.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data)
        })
      }
      toast.error(t("members.messages.delete_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (data, id) => {
      queryClient.removeQueries({ queryKey: ['members', id] })
      queryClient.invalidateQueries({ queryKey: ['members'] })
      toast.success(t("members.messages.delete_success"), {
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
