import { useMutation, useQueryClient, QueryKey } from "@tanstack/react-query"
import { PastorsApi } from "@/modules/pastors/api-client/pastors"
import { ApiError } from "@/types/Api"
import {
  PastorResource,
  PastorsCollection,
  PastorCreateData,
  PastorUpdateData,
  ContractResource,
  ContractCreateData,
  ContractUpdateData,
  ChurchHistoryResource,
  ChurchHistoryCreateData,
  ChurchHistoryUpdateData,
} from "@/modules/pastors/types"
import { toast } from "sonner"
import { useTranslation } from "@/context/i18n-context"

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

  type PastorsListsContext = { previousLists: [QueryKey, PastorsCollection | undefined][] }

  const update = useMutation<
    { message: string; pastor: PastorResource },
    ApiError,
    PastorUpdateData,
    PastorsListsContext & { previousItem: PastorResource | undefined; id: string | number }
  >({
    mutationFn: ({ id, ...data }) => PastorsApi.patch(id, data),
    onMutate: async ({ id, ...data }) => {
      await queryClient.cancelQueries({ queryKey: ["pastors"] })
      const previousLists = queryClient.getQueriesData<PastorsCollection>({ queryKey: ["pastors", "index"] }) as [QueryKey, PastorsCollection | undefined][]
      const previousItem = queryClient.getQueryData<PastorResource>(["pastors", "show", id])

      queryClient.setQueriesData({ queryKey: ["pastors", "index"], exact: false }, (old: PastorsCollection | undefined) => {
        if (!old?.data) return old
        return {
          ...old,
          data: old.data.map((item: PastorResource) =>
            String(item.id) === String(id)
              ? { ...item, attributes: { ...item.attributes, ...data, updated_at: new Date().toISOString() } }
              : item
          ),
        }
      })

      return { previousLists, previousItem, id }
    },
    onError: (error, _vars, context) => {
      if (context?.previousLists) {
        context.previousLists.forEach(([key, data]) => queryClient.setQueryData(key, data))
      }
      toast.error(t("pastors.messages.update_error"), { description: error.message, position: "top-right" })
    },
    onSuccess: (res) => {
      toast.success(res.message ?? t("pastors.messages.update_success"), { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: ["pastors"] })
    },
  })

  const destroy = useMutation<
    { message: string },
    ApiError,
    string | number,
    PastorsListsContext
  >({
    mutationFn: (id) => PastorsApi.delete(id) as unknown as Promise<{ message: string }>,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["pastors"] })
      const previousLists = queryClient.getQueriesData<PastorsCollection>({ queryKey: ["pastors", "index"] }) as [QueryKey, PastorsCollection | undefined][]
      queryClient.setQueriesData({ queryKey: ["pastors", "index"], exact: false }, (old: PastorsCollection | undefined) => {
        if (!old?.data) return old
        return {
          ...old,
          data: old.data.filter((item: PastorResource) => String(item.id) !== String(id)),
          meta: { ...old.meta, total: (old.meta?.total ?? 1) - 1 },
        }
      })
      return { previousLists, id }
    },
    onError: (error, _id, context) => {
      if (context?.previousLists) {
        context.previousLists.forEach(([key, data]) => queryClient.setQueryData(key, data))
      }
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

export const useContractsMutations = (pastorId: string | number) => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const create = useMutation<{ message: string; contract: ContractResource }, ApiError, Omit<ContractCreateData, "pastor_id">>({
    mutationFn: (data) =>
      PastorsApi.createContract(pastorId, { ...data, pastor_id: Number(pastorId) } as unknown as ContractCreateData),
    onSuccess: (res) => {
      toast.success(res.message ?? t("pastors.messages.contract_create_success"), { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: ["pastors", pastorId, "contracts"] })
      queryClient.invalidateQueries({ queryKey: ["pastors", "show", pastorId] })
    },
    onError: (error) => {
      toast.error(t("pastors.messages.contract_create_error"), { description: error.message, position: "top-right" })
    },
  })

  const update = useMutation<{ message: string; contract: ContractResource }, ApiError, ContractUpdateData>({
    mutationFn: ({ id, ...data }) => PastorsApi.updateContract(id, data),
    onSuccess: (res) => {
      toast.success(res.message ?? t("pastors.messages.contract_update_success"), { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: ["pastors", pastorId, "contracts"] })
      queryClient.invalidateQueries({ queryKey: ["pastors", "show", pastorId] })
    },
    onError: (error) => {
      toast.error(t("pastors.messages.contract_update_error"), { description: error.message, position: "top-right" })
    },
  })

  const destroy = useMutation<{ message: string }, ApiError, string | number>({
    mutationFn: (id) => PastorsApi.deleteContract(id),
    onSuccess: () => {
      toast.success(t("pastors.messages.contract_delete_success"), { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: ["pastors", pastorId, "contracts"] })
      queryClient.invalidateQueries({ queryKey: ["pastors", "show", pastorId] })
    },
    onError: (error) => {
      toast.error(t("pastors.messages.contract_delete_error"), { description: error.message, position: "top-right" })
    },
  })

  return { create, update, destroy }
}

export const useChurchHistoriesMutations = (pastorId: string | number) => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const create = useMutation<{ message: string; church_history: ChurchHistoryResource }, ApiError, Omit<ChurchHistoryCreateData, "pastor_id">>({
    mutationFn: (data) => PastorsApi.createChurchHistory(pastorId, { ...data, pastor_id: Number(pastorId) }),
    onSuccess: (res) => {
      toast.success(res.message ?? t("pastors.messages.history_create_success"), { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: ["pastors", pastorId, "church-histories"] })
      queryClient.invalidateQueries({ queryKey: ["pastors", "show", pastorId] })
    },
    onError: (error) => {
      toast.error(t("pastors.messages.history_create_error"), { description: error.message, position: "top-right" })
    },
  })

  const update = useMutation<{ message: string; church_history: ChurchHistoryResource }, ApiError, ChurchHistoryUpdateData>({
    mutationFn: ({ id, ...data }) => PastorsApi.updateChurchHistory(id, data),
    onSuccess: (res) => {
      toast.success(res.message ?? t("pastors.messages.history_update_success"), { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: ["pastors", pastorId, "church-histories"] })
    },
    onError: (error) => {
      toast.error(t("pastors.messages.history_update_error"), { description: error.message, position: "top-right" })
    },
  })

  const destroy = useMutation<{ message: string }, ApiError, string | number>({
    mutationFn: (id) => PastorsApi.deleteChurchHistory(id),
    onSuccess: () => {
      toast.success(t("pastors.messages.history_delete_success"), { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: ["pastors", pastorId, "church-histories"] })
    },
    onError: (error) => {
      toast.error(t("pastors.messages.history_delete_error"), { description: error.message, position: "top-right" })
    },
  })

  return { create, update, destroy }
}
