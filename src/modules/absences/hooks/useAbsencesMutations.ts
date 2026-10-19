import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { absencesApi } from "../api-client/absences"
import {
  AbsenceResource,
  CreateAbsenceData,
  UpdateAbsenceData,
  RejectAbsenceData,
  AbsenceSettings,
} from "../types"
import { ApiError } from "@/types/Api"
import { useTranslation } from "@/context/i18n-context"

export const useAbsencesMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const create = useMutation<
    { message: string; absence: AbsenceResource },
    ApiError,
    CreateAbsenceData
  >({
    mutationFn: (data) => absencesApi.create(data),
    onSuccess: (res) => {
      toast.success(res.message ?? t("absences.messages.create_success"), {
        position: "top-right",
      })
      queryClient.invalidateQueries({ queryKey: ["absences"] })
    },
    onError: (error) => {
      toast.error(t("absences.messages.create_error"), {
        description: error.message,
        position: "top-right",
      })
    },
  })

  const update = useMutation<
    { message: string; absence: AbsenceResource },
    ApiError,
    UpdateAbsenceData
  >({
    mutationFn: ({ id, ...data }) => absencesApi.update(id!, data),
    onSuccess: (res) => {
      toast.success(res.message ?? t("absences.messages.update_success"), {
        position: "top-right",
      })
      queryClient.invalidateQueries({ queryKey: ["absences"] })
    },
    onError: (error) => {
      toast.error(t("absences.messages.update_error"), {
        description: error.message,
        position: "top-right",
      })
    },
  })

  const destroy = useMutation<{ message: string }, ApiError, string | number>({
    mutationFn: (id) => absencesApi.delete(id),
    onSuccess: (res) => {
      toast.success(res.message ?? t("absences.messages.delete_success"), {
        position: "top-right",
      })
      queryClient.invalidateQueries({ queryKey: ["absences"] })
    },
    onError: (error) => {
      toast.error(t("absences.messages.delete_error"), {
        description: error.message,
        position: "top-right",
      })
    },
  })

  const approve = useMutation<
    { message: string; absence: AbsenceResource },
    ApiError,
    string | number
  >({
    mutationFn: (id) => absencesApi.approve(id),
    onSuccess: (res) => {
      toast.success(res.message ?? t("absences.messages.approve_success"), {
        position: "top-right",
      })
      queryClient.invalidateQueries({ queryKey: ["absences"] })
    },
    onError: (error) => {
      toast.error(t("absences.messages.approve_error"), {
        description: error.message,
        position: "top-right",
      })
    },
  })

  const reject = useMutation<
    { message: string; absence: AbsenceResource },
    ApiError,
    { id: string | number; data: RejectAbsenceData }
  >({
    mutationFn: ({ id, data }) => absencesApi.reject(id, data),
    onSuccess: (res) => {
      toast.success(res.message ?? t("absences.messages.reject_success"), {
        position: "top-right",
      })
      queryClient.invalidateQueries({ queryKey: ["absences"] })
    },
    onError: (error) => {
      toast.error(t("absences.messages.reject_error"), {
        description: error.message,
        position: "top-right",
      })
    },
  })

  const updateSettings = useMutation<
    { message: string; data: AbsenceSettings },
    ApiError,
    AbsenceSettings
  >({
    mutationFn: (data) => absencesApi.updateSettings(data),
    onSuccess: (res) => {
      toast.success(res.message ?? t("absences.messages.settings_update_success"), {
        position: "top-right",
      })
      queryClient.setQueryData(["absences", "settings"], res.data)
      queryClient.invalidateQueries({ queryKey: ["absences"] })
    },
    onError: (error) => {
      toast.error(t("absences.messages.settings_update_error"), {
        description: error.message,
        position: "top-right",
      })
    },
  })

  const batchApprove = useMutation<
    { message: string; approved_count: number },
    ApiError,
    (number | string)[]
  >({
    mutationFn: (ids) => absencesApi.batchApprove(ids),
    onSuccess: (res) => {
      toast.success(res.message ?? t("absences.messages.batch_approve_success"), {
        position: "top-right",
      })
      queryClient.invalidateQueries({ queryKey: ["absences"] })
    },
    onError: (error) => {
      toast.error(t("absences.messages.batch_approve_error"), {
        description: error.message,
        position: "top-right",
      })
    },
  })

  const batchReject = useMutation<
    { message: string; rejected_count: number },
    ApiError,
    { ids: (number | string)[]; rejection_reason: string }
  >({
    mutationFn: ({ ids, rejection_reason }) => absencesApi.batchReject(ids, rejection_reason),
    onSuccess: (res) => {
      toast.success(res.message ?? t("absences.messages.batch_reject_success"), {
        position: "top-right",
      })
      queryClient.invalidateQueries({ queryKey: ["absences"] })
    },
    onError: (error) => {
      toast.error(t("absences.messages.batch_reject_error"), {
        description: error.message,
        position: "top-right",
      })
    },
  })

  return {
    create,
    update,
    destroy,
    approve,
    reject,
    batchApprove,
    batchReject,
    updateSettings,
    isLoading:
      create.isPending ||
      update.isPending ||
      destroy.isPending ||
      approve.isPending ||
      reject.isPending ||
      batchApprove.isPending ||
      batchReject.isPending ||
      updateSettings.isPending,
  }
}

