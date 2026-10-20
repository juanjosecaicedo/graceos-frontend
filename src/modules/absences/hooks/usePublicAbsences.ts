import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  publicAbsencesApi,
} from "../api-client/public-absences"
import { PublicCreateAbsenceData, PublicAbsenceFilters } from "../types"

export const publicAbsenceKeys = {
  all: ["public-absences"] as const,
  lists: () => [...publicAbsenceKeys.all, "lists"] as const,
  list: (params: Record<string, unknown>) => [...publicAbsenceKeys.lists(), params] as const,
  balance: (params: Record<string, unknown>) => [...publicAbsenceKeys.all, "balance", params] as const,
  types: () => [...publicAbsenceKeys.all, "types"] as const,
}

export function usePublicMemberAbsences(
  params: PublicAbsenceFilters & { enabled?: boolean } = {}
) {
  const { member_id, document_number, page, per_page, category, status, enabled = true } = params

  return useQuery({
    queryKey: publicAbsenceKeys.list({ member_id, document_number, page, per_page, category, status }),
    queryFn: () =>
      publicAbsencesApi.getAbsences({
        member_id,
        document_number,
        page,
        per_page,
        category,
        status,
      }),
    enabled: Boolean(enabled && (member_id || document_number)),
    staleTime: 1000 * 60 * 2, // 2 minutes
  })
}

export function usePublicAbsenceVacationBalance(
  params: { member_id?: string | number; document_number?: string; enabled?: boolean } = {}
) {
  const { member_id, document_number, enabled = true } = params

  return useQuery({
    queryKey: publicAbsenceKeys.balance({ member_id, document_number }),
    queryFn: async () => {
      const res = await publicAbsencesApi.getVacationBalance({ member_id, document_number })
      return res.data
    },
    enabled: Boolean(enabled && (member_id || document_number)),
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

export function usePublicAbsenceTypes() {
  return useQuery({
    queryKey: publicAbsenceKeys.types(),
    queryFn: () => publicAbsencesApi.getTypes(),
    staleTime: 1000 * 60 * 30, // 30 minutes
  })
}

export function usePublicAbsenceMutations() {
  const queryClient = useQueryClient()

  const createAbsence = useMutation({
    mutationFn: (data: PublicCreateAbsenceData) =>
      publicAbsencesApi.createAbsence(data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: publicAbsenceKeys.all })
      toast.success(res.message || "Solicitud de ausencia enviada con éxito", {
        position: "top-right",
      })
    },
    onError: (error: Error) => {
      toast.error(error.message || "Error al registrar la solicitud de ausencia", {
        position: "top-right",
      })
    },
  })

  const cancelAbsence = useMutation({
    mutationFn: ({
      id,
      member_id,
      document_number,
    }: {
      id: string | number
      member_id?: string | number
      document_number?: string
    }) =>
      publicAbsencesApi.cancelAbsence(id, { member_id, document_number }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: publicAbsenceKeys.all })
      toast.success(res.message || "Solicitud de ausencia cancelada con éxito", {
        position: "top-right",
      })
    },
    onError: (error: Error) => {
      toast.error(error.message || "Error al cancelar la solicitud de ausencia", {
        position: "top-right",
      })
    },
  })

  return {
    createAbsence,
    cancelAbsence,
    isCreating: createAbsence.isPending,
    isCancelling: cancelAbsence.isPending,
  }
}
