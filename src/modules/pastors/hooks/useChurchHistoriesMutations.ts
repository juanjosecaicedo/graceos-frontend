import { useMutation, useQueryClient } from "@tanstack/react-query"
import { PastorsApi } from "@/modules/pastors/api-client/pastors"
import { ApiError } from "@/types/Api"
import {
  ChurchHistoryResource,
  ChurchHistoryCreateData,
  ChurchHistoryUpdateData,
} from "@/modules/pastors/types"
import { toast } from "@/lib/toast"
import { useTranslation } from "@/context/i18n-context"

export const useChurchHistoriesMutations = (pastorId: string | number) => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["pastors", pastorId, "church-histories"] })
    queryClient.invalidateQueries({ queryKey: ["pastors", "show", pastorId] })
  }

  const create = useMutation<
    { message: string; church_history: ChurchHistoryResource },
    ApiError,
    Omit<ChurchHistoryCreateData, "pastor_id">
  >({
    mutationFn: (data) => PastorsApi.createChurchHistory(pastorId, { ...data, pastor_id: Number(pastorId) }),
    onSuccess: (res) => {
      toast.success(res.message ?? t("pastors.messages.history_create_success"), { position: "top-right" })
      invalidate()
    },
    onError: (error) => {
      toast.error(t("pastors.messages.history_create_error"), { description: error.message, position: "top-right" })
    },
  })

  const update = useMutation<
    { message: string; church_history: ChurchHistoryResource },
    ApiError,
    ChurchHistoryUpdateData
  >({
    mutationFn: ({ id, ...data }) => PastorsApi.updateChurchHistory(id, data),
    onSuccess: (res) => {
      toast.success(res.message ?? t("pastors.messages.history_update_success"), { position: "top-right" })
      invalidate()
    },
    onError: (error) => {
      toast.error(t("pastors.messages.history_update_error"), { description: error.message, position: "top-right" })
    },
  })

  const destroy = useMutation<{ message: string }, ApiError, string | number>({
    mutationFn: (id) => PastorsApi.deleteChurchHistory(id),
    onSuccess: () => {
      toast.success(t("pastors.messages.history_delete_success"), { position: "top-right" })
      invalidate()
    },
    onError: (error) => {
      toast.error(t("pastors.messages.history_delete_error"), { description: error.message, position: "top-right" })
    },
  })

  return { create, update, destroy }
}

