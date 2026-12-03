import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "@/lib/toast"
import { absencesApi } from "../api-client/absences"
import {
  AbsenceResource,
  RejectAbsenceData,
  AbsenceSettings,
  BatchAbsencesResponse,
} from "../types"
import { ApiError } from "@/types/Api"
import { useTranslation } from "@/context/i18n-context"

export const useAbsenceWorkflowMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const approve = useMutation<{ message: string; absence: AbsenceResource }, ApiError, string | number>({
    mutationFn: (id) => absencesApi.approve(id),
    onSuccess: (res) => {
      toast.success(res.message ?? t("absences.messages.approve_success"), { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: ["absences"] })
    },
    onError: (error) => {
      toast.error(t("absences.messages.approve_error"), { description: error.message, position: "top-right" })
    },
  })

  const reject = useMutation<
    { message: string; absence: AbsenceResource },
    ApiError,
    { id: string | number; data: RejectAbsenceData }
  >({
    mutationFn: ({ id, data }) => absencesApi.reject(id, data),
    onSuccess: (res) => {
      toast.success(res.message ?? t("absences.messages.reject_success"), { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: ["absences"] })
    },
    onError: (error) => {
      toast.error(t("absences.messages.reject_error"), { description: error.message, position: "top-right" })
    },
  })

  const batchApprove = useMutation<BatchAbsencesResponse, ApiError, (number | string)[]>({
    mutationFn: (ids) => absencesApi.batchApprove(ids),
    onSuccess: (res) => {
      toast.success(res.message ?? t("absences.messages.batch_approve_success"), { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: ["absences"] })
    },
    onError: (error) => {
      toast.error(t("absences.messages.batch_approve_error"), { description: error.message, position: "top-right" })
    },
  })

  const batchReject = useMutation<
    BatchAbsencesResponse,
    ApiError,
    { ids: (number | string)[]; rejection_reason: string }
  >({
    mutationFn: ({ ids, rejection_reason }) => absencesApi.batchReject(ids, rejection_reason),
    onSuccess: (res) => {
      toast.success(res.message ?? t("absences.messages.batch_reject_success"), { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: ["absences"] })
    },
    onError: (error) => {
      toast.error(t("absences.messages.batch_reject_error"), { description: error.message, position: "top-right" })
    },
  })

  const updateSettings = useMutation<{ message: string; data: AbsenceSettings }, ApiError, AbsenceSettings>({
    mutationFn: (data) => absencesApi.updateSettings(data),
    onSuccess: (res) => {
      toast.success(res.message ?? t("absences.messages.settings_update_success"), { position: "top-right" })
      queryClient.setQueryData(["absences", "settings"], res.data)
      queryClient.invalidateQueries({ queryKey: ["absences"] })
    },
    onError: (error) => {
      toast.error(t("absences.messages.settings_update_error"), { description: error.message, position: "top-right" })
    },
  })

  return { approve, reject, batchApprove, batchReject, updateSettings }
}

