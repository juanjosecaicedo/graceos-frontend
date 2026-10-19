import { useMutation, useQueryClient, QueryKey } from "@tanstack/react-query";
import { MembersApi } from "@/modules/members/api-client/members";
import { ApiError } from "@/types/Api";
import { MemberResource, MembersCollection as Root, CreateData, UpdateData, MemberAttributes, VisitorCreateData } from "@/modules/members/types/members";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";

type CreateContext = {
  previousLists: [QueryKey, Root | undefined][] | undefined
  tempItem: MemberResource
}

type UpdateContext = {
  previousItem: { data: MemberResource } | undefined
  previousLists: [QueryKey, Root | undefined][] | undefined
  id: string | number
}

type DeleteContext = Omit<UpdateContext, 'previousItem'> & {
  previousItem: MemberResource | undefined
}

export const useMembersMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation<{ data: MemberResource }, ApiError, CreateData, CreateContext>({
    mutationFn: (data) => MembersApi.create(data),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: ['members'] })

      const previousLists = queryClient.getQueriesData<Root>({ queryKey: ['members', 'index'] }) as [QueryKey, Root | undefined][]

      const tempItem: MemberResource = {
        id: String(Date.now()),
        type: 'members',
        attributes: {
          ...newItem,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as MemberAttributes,
      }

      queryClient.setQueriesData(
        { queryKey: ['members', 'index'], exact: false },
        (oldData: Root | undefined) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: [tempItem, ...oldData.data],
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 0) + 1 },
          }
        }
      )

      return { previousLists, tempItem }
    },
    onError: (error, _newItem, context) => {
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
    onSuccess: (_data, newItem) => {
      toast.success(t("members.messages.create_success"), {
        description: t("members.messages.name_desc", { name: `${newItem.first_name} ${newItem.last_name}` }),
        position: 'top-right',
      })
      queryClient.invalidateQueries({ queryKey: ['members'] })
      const churchId =
        _data?.data?.attributes?.church_id ??
        (_data as unknown as { member?: MemberResource })?.member?.attributes?.church_id ??
        newItem.church_id
      if (churchId) {
        queryClient.invalidateQueries({ queryKey: ['teams', 'available-members', churchId] })
      }
    },
  })

  const update = useMutation<{ data: MemberResource }, ApiError, UpdateData, UpdateContext>({
    mutationFn: ({ id, ...data }: UpdateData) => MembersApi.update(id, data),
    onMutate: async ({ id, ...data }: UpdateData): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: ['members'] })

      const previousItem = queryClient.getQueryData<{ data: MemberResource }>(['members', 'show', id])
      const previousLists = queryClient.getQueriesData<Root>({ queryKey: ['members', 'index'] }) as [QueryKey, Root | undefined][]

      queryClient.setQueriesData(
        { queryKey: ['members', 'index'], exact: false },
        (oldData: Root | undefined) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.map((item: MemberResource) =>
              String(item.id) === String(id)
                ? {
                  ...item,
                  attributes: {
                    ...item.attributes,
                    ...data,
                    updated_at: new Date().toISOString(),
                  },
                }
                : item
            ),
          }
        }
      )

      if (previousItem) {
        queryClient.setQueryData(['members', 'show', id], (old: { data: MemberResource } | undefined) => {
          if (!old) return old
          return {
            ...old,
            data: {
              ...old.data,
              attributes: { ...old.data.attributes, ...data, updated_at: new Date().toISOString() },
            },
          }
        })
      }

      return { previousItem, previousLists, id: id! }
    },
    onError: (error, _newItem, context) => {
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
    onSuccess: (_data, newItem) => {
      toast.success(t("members.messages.update_success"), {
        description: t("members.messages.name_desc", { name: `${newItem.first_name ?? ''} ${newItem.last_name ?? ''}` }),
        position: 'top-right',
      })
      queryClient.invalidateQueries({ queryKey: ['members'] })
      queryClient.invalidateQueries({ queryKey: ['teams', 'available-members', newItem.church_id] })
    },
  })

  const destroy = useMutation<void, ApiError, number | string, DeleteContext>({
    mutationFn: (id) => MembersApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: ['members'] })
      const previousLists = queryClient.getQueriesData<Root>({ queryKey: ['members', 'index'] }) as [QueryKey, Root | undefined][]
      const previousItem = queryClient.getQueryData<MemberResource>(['members', 'show', id])

      queryClient.setQueriesData(
        { queryKey: ['members', 'index'], exact: false },
        (oldData: Root | undefined) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.filter((item: MemberResource) => String(item.id) !== String(id)),
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 1) - 1 },
          }
        }
      )
      return { previousLists, previousItem, id }
    },
    onError: (error, _id, context) => {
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
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ['members', id] })
      queryClient.invalidateQueries({ queryKey: ['members'] })
      toast.success(t("members.messages.delete_success"), {
        position: 'top-right',
      })
      queryClient.invalidateQueries({ queryKey: ['teams', 'available-members', undefined] })
    }
  })

  const createVisitor = useMutation<{ data: MemberResource }, ApiError, VisitorCreateData, CreateContext>({
    mutationFn: (data) => MembersApi.createVisitor(data),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: ['members'] })

      const previousLists = queryClient.getQueriesData<Root>({ queryKey: ['members', 'index'] }) as [QueryKey, Root | undefined][]

      const tempItem: MemberResource = {
        id: String(Date.now()),
        type: 'members',
        attributes: {
          ...newItem,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as MemberAttributes,
      }

      queryClient.setQueriesData(
        { queryKey: ['members', 'index'], exact: false },
        (oldData: Root | undefined) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: [tempItem, ...oldData.data],
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 0) + 1 },
          }
        }
      )

      return { previousLists, tempItem }
    },
    onError: (error, _newItem, context) => {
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
    onSuccess: (_data, newItem) => {
      toast.success(t("members.messages.create_success"), {
        description: t("members.messages.name_desc", { name: `${newItem.first_name} ${newItem.last_name}` }),
        position: 'top-right',
      })
      queryClient.invalidateQueries({ queryKey: ['members'] })
    },
  })

  return {
    create,
    update,
    destroy,
    createVisitor,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  }
}
