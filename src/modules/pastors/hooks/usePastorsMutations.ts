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

export const usePastorsMutations = () => {
  const queryClient = useQueryClient()

  const create = useMutation<{ message: string; pastor: PastorResource }, ApiError, PastorCreateData>({
    mutationFn: (data) => PastorsApi.create(data),
    onSuccess: (res) => {
      toast.success(res.message ?? "Pastor creado exitosamente.", { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: ["pastors"] })
    },
    onError: (error) => {
      toast.error("Error al crear el pastor", { description: error.message, position: "top-right" })
    },
  })

  const update = useMutation<{ message: string; pastor: PastorResource }, ApiError, PastorUpdateData>({
    mutationFn: ({ id, ...data }) => PastorsApi.patch(id, data),
    onMutate: async ({ id, ...data }) => {
      await queryClient.cancelQueries({ queryKey: ["pastors"] })
      const previousLists = queryClient.getQueriesData<PastorsCollection>({ queryKey: ["pastors", "index"] }) as [QueryKey, PastorsCollection | undefined][]
      const previousItem = queryClient.getQueryData<PastorResource>(["pastors", "show", id])

      queryClient.setQueriesData({ queryKey: ["pastors", "index"], exact: false }, (old: any) => {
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
    onError: (error, _vars, context: any) => {
      if (context?.previousLists) {
        context.previousLists.forEach(([key, data]: [QueryKey, any]) => queryClient.setQueryData(key, data))
      }
      toast.error("Error al actualizar el pastor", { description: error.message, position: "top-right" })
    },
    onSuccess: (res) => {
      toast.success(res.message ?? "Pastor actualizado exitosamente.", { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: ["pastors"] })
    },
  })

  const destroy = useMutation<{ message: string }, ApiError, string | number>({
    mutationFn: (id) => PastorsApi.delete(id) as unknown as Promise<{ message: string }>,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["pastors"] })
      const previousLists = queryClient.getQueriesData<PastorsCollection>({ queryKey: ["pastors", "index"] }) as [QueryKey, PastorsCollection | undefined][]
      queryClient.setQueriesData({ queryKey: ["pastors", "index"], exact: false }, (old: any) => {
        if (!old?.data) return old
        return {
          ...old,
          data: old.data.filter((item: PastorResource) => String(item.id) !== String(id)),
          meta: { ...old.meta, total: (old.meta?.total ?? 1) - 1 },
        }
      })
      return { previousLists, id }
    },
    onError: (error, _id, context: any) => {
      if (context?.previousLists) {
        context.previousLists.forEach(([key, data]: [QueryKey, any]) => queryClient.setQueryData(key, data))
      }
      toast.error("Error al eliminar el pastor", { description: error.message, position: "top-right" })
    },
    onSuccess: (_res, id) => {
      queryClient.removeQueries({ queryKey: ["pastors", "show", id] })
      queryClient.invalidateQueries({ queryKey: ["pastors"] })
      toast.success("Pastor eliminado exitosamente.", { position: "top-right" })
    },
  })

  return { create, update, destroy, isLoading: create.isPending || update.isPending || destroy.isPending }
}

export const useContractsMutations = (pastorId: string | number) => {
  const queryClient = useQueryClient()

  const create = useMutation<{ message: string; contract: ContractResource }, ApiError, Omit<ContractCreateData, "pastor_id">>({
    mutationFn: (data) => PastorsApi.createContract(pastorId, { ...data, pastor_id: Number(pastorId) }),
    onSuccess: (res) => {
      toast.success(res.message ?? "Contrato creado exitosamente.", { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: ["pastors", pastorId, "contracts"] })
      queryClient.invalidateQueries({ queryKey: ["pastors", "show", pastorId] })
    },
    onError: (error) => {
      toast.error("Error al crear el contrato", { description: error.message, position: "top-right" })
    },
  })

  const update = useMutation<{ message: string; contract: ContractResource }, ApiError, ContractUpdateData>({
    mutationFn: ({ id, ...data }) => PastorsApi.updateContract(id, data),
    onSuccess: (res) => {
      toast.success(res.message ?? "Contrato actualizado exitosamente.", { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: ["pastors", pastorId, "contracts"] })
      queryClient.invalidateQueries({ queryKey: ["pastors", "show", pastorId] })
    },
    onError: (error) => {
      toast.error("Error al actualizar el contrato", { description: error.message, position: "top-right" })
    },
  })

  const destroy = useMutation<{ message: string }, ApiError, string | number>({
    mutationFn: (id) => PastorsApi.deleteContract(id),
    onSuccess: () => {
      toast.success("Contrato eliminado exitosamente.", { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: ["pastors", pastorId, "contracts"] })
      queryClient.invalidateQueries({ queryKey: ["pastors", "show", pastorId] })
    },
    onError: (error) => {
      toast.error("Error al eliminar el contrato", { description: error.message, position: "top-right" })
    },
  })

  return { create, update, destroy }
}

export const useChurchHistoriesMutations = (pastorId: string | number) => {
  const queryClient = useQueryClient()

  const create = useMutation<{ message: string; church_history: ChurchHistoryResource }, ApiError, Omit<ChurchHistoryCreateData, "pastor_id">>({
    mutationFn: (data) => PastorsApi.createChurchHistory(pastorId, { ...data, pastor_id: Number(pastorId) }),
    onSuccess: (res) => {
      toast.success(res.message ?? "Historial creado exitosamente.", { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: ["pastors", pastorId, "church-histories"] })
      queryClient.invalidateQueries({ queryKey: ["pastors", "show", pastorId] })
    },
    onError: (error) => {
      toast.error("Error al crear el historial", { description: error.message, position: "top-right" })
    },
  })

  const update = useMutation<{ message: string; church_history: ChurchHistoryResource }, ApiError, ChurchHistoryUpdateData>({
    mutationFn: ({ id, ...data }) => PastorsApi.updateChurchHistory(id, data),
    onSuccess: (res) => {
      toast.success(res.message ?? "Historial actualizado exitosamente.", { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: ["pastors", pastorId, "church-histories"] })
    },
    onError: (error) => {
      toast.error("Error al actualizar el historial", { description: error.message, position: "top-right" })
    },
  })

  const destroy = useMutation<{ message: string }, ApiError, string | number>({
    mutationFn: (id) => PastorsApi.deleteChurchHistory(id),
    onSuccess: () => {
      toast.success("Historial eliminado exitosamente.", { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: ["pastors", pastorId, "church-histories"] })
    },
    onError: (error) => {
      toast.error("Error al eliminar el historial", { description: error.message, position: "top-right" })
    },
  })

  return { create, update, destroy }
}
