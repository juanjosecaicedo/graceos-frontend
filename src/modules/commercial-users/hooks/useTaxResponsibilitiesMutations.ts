import {useQueryClient, useMutation} from "@tanstack/react-query";
import {
  Responsibility,
  CreateData,
  Root,
  DataResponse,
  UpdateData
} from "@/modules/commercial-users/types/tax-responsibilities";
import {ApiError} from "@/types/Api";
import {
  taxResponsibilitiesApi
} from "@/modules/commercial-users/api-client/tex-responsibilities";
import {toast} from "sonner";
import {useTranslation} from "@/context/i18n-context";

type CreateContext = {
  previousLists: unknown
  tempItem: Responsibility
}

type UpdateContext = {
  previousItem: unknown
  previousLists: unknown
  id: string | number
}

type DeleteContext = UpdateContext

export const useTaxResponsibilitiesMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation<DataResponse, ApiError, CreateData, CreateContext>({
    mutationFn: (data) => taxResponsibilitiesApi.create(data),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({queryKey: ['commercial-users', 'tax-responsibilities']})
      const previousLists = queryClient.getQueryData<Root>(['commercial-users', 'tax-responsibilities'])
      const tempItem = {
        ...newItem,
        id: Date.now(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      queryClient.setQueriesData(
        {queryKey: ['commercial-users', 'tax-responsibilities'], exact: false},
        (oldData: Root | undefined) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: [tempItem, ...oldData.data],
            total: oldData.total + 1
          }
        }
      )

      return {previousLists, tempItem}
    },
    onError: (error, newItem, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['commercial-users', 'tax-responsibilities'], context?.previousLists)
      }
      toast.error(t("commercial-users.messages.tax_create_error"), {
        position: 'top-right',
        description: error.message,
      })
    },

    onSuccess: (data, newItem) => {
      console.log(data)
      toast.success(t("commercial-users.messages.tax_create_success"), {
        description: t("commercial-users.messages.tax_name_desc", { name: newItem.name ?? "" }),
        position: 'top-right',
      })
    },
  })

  const update = useMutation<DataResponse, ApiError, UpdateData, UpdateContext>({
    mutationFn: ({id, ...data}: UpdateData) => taxResponsibilitiesApi.update(id, data),
    onMutate: async ({id, ...data}: UpdateData): Promise<UpdateContext> => {
      await queryClient.cancelQueries({queryKey: ['commercial-users', 'tax-responsibilities']})

      const previousItem = queryClient.getQueryData<Root>(['commercial-users', 'tax-responsibilities', id])
      const previousLists = queryClient.getQueryData<Root>(['commercial-users', 'tax-responsibilities'])

      queryClient.setQueriesData(
        {queryKey: ['commercial-users', 'tax-responsibilities'], exact: false},
        (oldData: Root | undefined) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.map((item: Responsibility) =>
              item.id === id
                ? {
                  ...item,
                  ...data,
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                  _isOptimistic: true
                }
                : item
            )
          }
        }
      )
      return {previousItem, previousLists, id}
    },
    onError: (error, newItem, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['commercial-users', 'tax-responsibilities'], context?.previousLists)
      }

      toast.error(t("commercial-users.messages.tax_update_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (data, newItem) => {
      toast.success(t("commercial-users.messages.tax_update_success"), {
        description: t("commercial-users.messages.tax_name_desc", { name: newItem.name ?? "" }),
        position: 'top-right',
      })
    },
  })

  const destroy = useMutation<void, ApiError, string, DeleteContext>({
    mutationFn: (id: number | string) => taxResponsibilitiesApi.delete(id),
    onMutate: async (id: number | string): Promise<DeleteContext> => {
      await queryClient.cancelQueries({queryKey: ['commercial-users', 'tax-responsibilities']})
      const previousLists = queryClient.getQueryData<Root>(['commercial-users', 'tax-responsibilities'])
      const previousItem = queryClient.getQueryData<Responsibility>(['commercial-users', 'tax-responsibilities', id])

      queryClient.setQueriesData(
        {queryKey: ['commercial-users', 'tax-responsibilities'], exact: false},
        (oldData: Root | undefined) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.filter((item: Responsibility) => item.id !== id),
            total: oldData.total - 1
          }
        }
      )
      return {previousLists, previousItem, id}
    },
    onError: (error, id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['commercial-users', 'tax-responsibilities'], context?.previousLists)
      }
      toast.error(t("commercial-users.messages.tax_delete_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (data, id) => {
      queryClient.removeQueries({queryKey: ['commercial-users', 'tax-responsibilities', id]})
      toast.success(t("commercial-users.messages.tax_delete_success"), {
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