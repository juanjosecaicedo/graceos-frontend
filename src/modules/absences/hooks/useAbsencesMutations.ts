import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "@/lib/toast"
import { absencesApi } from "../api-client/absences"
import { AbsenceResource, CreateAbsenceData, UpdateAbsenceData } from "../types"
import { ApiError } from "@/types/Api"
import { useTranslation } from "@/context/i18n-context"
import { useAbsenceWorkflowMutations } from "./useAbsenceWorkflowMutations"

export const useAbsencesMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  const workflow = useAbsenceWorkflowMutations()

  const create = useMutation<{ message: string; absence: AbsenceResource }, ApiError, CreateAbsenceData>({
    mutationFn: (data) => absencesApi.create(data),
    onSuccess: (res) => {
      toast.success(res.message ?? t("absences.messages.create_success"), { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: ["absences"] })
    },
    onError: (error) => {
      toast.error(t("absences.messages.create_error"), { description: error.message, position: "top-right" })
    },
  })

  const update = useMutation<{ message: string; absence: AbsenceResource }, ApiError, UpdateAbsenceData>({
    mutationFn: ({ id, ...data }) => absencesApi.update(id!, data),
    onSuccess: (res) => {
      toast.success(res.message ?? t("absences.messages.update_success"), { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: ["absences"] })
    },
    onError: (error) => {
      toast.error(t("absences.messages.update_error"), { description: error.message, position: "top-right" })
    },
  })

  const destroy = useMutation<{ message: string }, ApiError, string | number>({
    mutationFn: (id) => absencesApi.delete(id),
    onSuccess: (res) => {
      toast.success(res.message ?? t("absences.messages.delete_success"), { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: ["absences"] })
    },
    onError: (error) => {
      toast.error(t("absences.messages.delete_error"), { description: error.message, position: "top-right" })
    },
  })

  return {
    create,
    update,
    destroy,
    ...workflow,
    isLoading:
      create.isPending ||
      update.isPending ||
      destroy.isPending ||
      workflow.approve.isPending ||
      workflow.reject.isPending ||
      workflow.batchApprove.isPending ||
      workflow.batchReject.isPending ||
      workflow.updateSettings.isPending,
  }
}
