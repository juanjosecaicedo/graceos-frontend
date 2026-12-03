import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "@/lib/toast"
import { publicAbsencesApi } from "../api-client/public-absences"
import { PublicCreateAbsenceData, PublicAbsenceFilters } from "../types"
import { useTranslation } from "@/context/i18n-context"

export const publicAbsenceKeys = {
  all: ["public-absences"] as const,
  lists: () => [...publicAbsenceKeys.all, "lists"] as const,
  list: (params: Record<string, unknown>) => [...publicAbsenceKeys.lists(), params] as const,
  balance: (params: Record<string, unknown>) => [...publicAbsenceKeys.all, "balance", params] as const,
  types: () => [...publicAbsenceKeys.all, "types"] as const,
}

export function usePublicMemberAbsences(params: PublicAbsenceFilters & { enabled?: boolean } = {}) {
  const { member_id, document_number, page, per_page, category, status, enabled = true } = params
  return useQuery({
    queryKey: publicAbsenceKeys.list({ member_id, document_number, page, per_page, category, status }),
    queryFn: () => publicAbsencesApi.getAbsences({ member_id, document_number, page, per_page, category, status }),
    enabled: Boolean(enabled && (member_id || document_number)),
    staleTime: 1000 * 60 * 2,
  })
}

export function usePublicAbsenceVacationBalance(
  params: { member_id?: string | number; document_number?: string; enabled?: boolean } = {}
) {
  const { member_id, document_number, enabled = true } = params
  return useQuery({
    queryKey: publicAbsenceKeys.balance({ member_id, document_number }),
    queryFn: async () => (await publicAbsencesApi.getVacationBalance({ member_id, document_number })).data,
    enabled: Boolean(enabled && (member_id || document_number)),
    staleTime: 1000 * 60 * 5,
  })
}

export function usePublicAbsenceTypes() {
  return useQuery({
    queryKey: publicAbsenceKeys.types(),
    queryFn: () => publicAbsencesApi.getTypes(),
    staleTime: 1000 * 60 * 30,
  })
}

export function usePublicAbsenceMutations() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const createAbsence = useMutation({
    mutationFn: (data: PublicCreateAbsenceData) => publicAbsencesApi.createAbsence(data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: publicAbsenceKeys.all })
      toast.success(res.message || t("absences.messages.create_success"), { position: "top-right" })
    },
    onError: (error: Error) => {
      toast.error(error.message || t("absences.messages.create_error"), { position: "top-right" })
    },
  })

  const cancelAbsence = useMutation({
    mutationFn: (p: { id: string | number; member_id?: string | number; document_number?: string }) =>
      publicAbsencesApi.cancelAbsence(p.id, { member_id: p.member_id, document_number: p.document_number }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: publicAbsenceKeys.all })
      toast.success(res.message || t("absences.messages.cancel_success"), { position: "top-right" })
    },
    onError: (error: Error) => {
      toast.error(error.message || t("absences.messages.cancel_error"), { position: "top-right" })
    },
  })

  return { createAbsence, cancelAbsence, isCreating: createAbsence.isPending, isCancelling: cancelAbsence.isPending }
}
