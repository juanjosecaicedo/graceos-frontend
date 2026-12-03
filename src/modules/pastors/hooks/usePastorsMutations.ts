import { useMutation, useQueryClient, QueryKey } from "@tanstack/react-query"
import { PastorsApi } from "@/modules/pastors/api-client/pastors"
import { ApiError } from "@/types/Api"
import {
  PastorResource,
  PastorsCollection,
  PastorCreateData,
  PastorUpdateData,
} from "@/modules/pastors/types"
import { toast } from "@/lib/toast"
import { useTranslation } from "@/context/i18n-context"

export { useChurchHistoriesMutations } from "./useChurchHistoriesMutations"

type PastorsListsContext = { previousLists: [QueryKey, PastorsCollection | undefined][] }

export const usePastorsMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const create = useMutation<{ message: string; pastor: PastorResource }, ApiError, PastorCreateData>({
    mutationFn: (data) => PastorsApi.create(data),
    onSuccess: (res) => {
      toast.success(res.message ?? t("pastors.messages.create_success"), { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: ["pastors"] })
    },
    onError: (error) => {
      toast.error(t("pastors.messages.create_error"), { description: error.message, position: "top-right" })
    },
  })

  const update = useMutation<
    { message: string; pastor: PastorResource },
    ApiError,
    PastorUpdateData,
    PastorsListsContext
  >({
    mutationFn: ({ id, ...data }) => PastorsApi.patch(id, data),
    onMutate: async ({ id, ...data }) => {
      await queryClient.cancelQueries({ queryKey: ["pastors"] })
      const previousLists = queryClient.getQueriesData<PastorsCollection>({ queryKey: ["pastors", "index"] }) as [
        QueryKey,
        PastorsCollection | undefined,
      ][]
      queryClient.setQueriesData({ queryKey: ["pastors", "index"], exact: false }, (old: PastorsCollection | undefined) =>
        old?.data
          ? {
              ...old,
              data: old.data.map((item) =>
                String(item.id) === String(id)
                  ? { ...item, attributes: { ...item.attributes, ...data, updated_at: new Date().toISOString() } }
                  : item
              ),
            }
          : old
      )
      return { previousLists }
    },
    onError: (error, _vars, context) => {
      context?.previousLists?.forEach(([key, data]) => queryClient.setQueryData(key, data))
      toast.error(t("pastors.messages.update_error"), { description: error.message, position: "top-right" })
    },
    onSuccess: (res) => {
      toast.success(res.message ?? t("pastors.messages.update_success"), { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: ["pastors"] })
    },
  })

  const destroy = useMutation<{ message: string }, ApiError, string | number, PastorsListsContext>({
    mutationFn: (id) => PastorsApi.delete(id) as unknown as Promise<{ message: string }>,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["pastors"] })
      const previousLists = queryClient.getQueriesData<PastorsCollection>({ queryKey: ["pastors", "index"] }) as [
        QueryKey,
        PastorsCollection | undefined,
      ][]
      queryClient.setQueriesData({ queryKey: ["pastors", "index"], exact: false }, (old: PastorsCollection | undefined) =>
        old?.data
          ? { ...old, data: old.data.filter((item) => String(item.id) !== String(id)) }
          : old
      )
      return { previousLists }
    },
    onError: (error, _id, context) => {
      context?.previousLists?.forEach(([key, data]) => queryClient.setQueryData(key, data))
      toast.error(t("pastors.messages.delete_error"), { description: error.message, position: "top-right" })
    },
    onSuccess: (_res, id) => {
      queryClient.removeQueries({ queryKey: ["pastors", "show", id] })
      queryClient.invalidateQueries({ queryKey: ["pastors"] })
      toast.success(t("pastors.messages.delete_success"), { position: "top-right" })
    },
  })

  return { create, update, destroy, isLoading: create.isPending || update.isPending || destroy.isPending }
}
