import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  publicAppointmentsApi,
  CreatePublicAppointmentPayload,
} from '../api-client/public-appointments'

export const publicAppointmentKeys = {
  all: ['public-appointments'] as const,
  lists: () => [...publicAppointmentKeys.all, 'lists'] as const,
  list: (params: Record<string, unknown>) => [...publicAppointmentKeys.lists(), params] as const,
  categories: () => [...publicAppointmentKeys.all, 'categories'] as const,
  slots: (date: string) => [...publicAppointmentKeys.all, 'slots', date] as const,
}

export function usePublicMemberAppointments(params: {
  member_id?: number | string
  document_number?: string
  page?: number
  per_page?: number
  status?: string
  enabled?: boolean
}) {
  const { member_id, document_number, page, per_page, status, enabled = true } = params

  return useQuery({
    queryKey: publicAppointmentKeys.list({ member_id, document_number, page, per_page, status }),
    queryFn: () => publicAppointmentsApi.getAppointments({ member_id, document_number, page, per_page, status }),
    enabled: Boolean(enabled && (member_id || document_number)),
    staleTime: 1000 * 60 * 2, // 2 minutes
  })
}

export function usePublicCategories() {
  return useQuery({
    queryKey: publicAppointmentKeys.categories(),
    queryFn: () => publicAppointmentsApi.getCategories(),
    staleTime: 1000 * 60 * 10, // 10 minutes
  })
}

export function useInfinitePublicCategories(
  filters: { search?: string; perPage?: number } = {},
  options: { enabled?: boolean } = {}
) {
  return useInfiniteQuery({
    queryKey: [...publicAppointmentKeys.categories(), 'infinite', filters],
    queryFn: ({ pageParam = 1 }) =>
      publicAppointmentsApi.getCategories({
        search: filters.search,
        page: pageParam as number,
        per_page: filters.perPage || 15,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const currentPage = lastPage.meta?.current_page || 1
      const lastPageNum = lastPage.meta?.last_page || 1
      return currentPage < lastPageNum ? currentPage + 1 : undefined
    },
    ...options,
  })
}

export function usePublicAvailableSlots(date: string) {
  return useQuery({
    queryKey: publicAppointmentKeys.slots(date),
    queryFn: () => publicAppointmentsApi.getAvailableSlots(date),
    enabled: Boolean(date),
  })
}

export function usePublicAppointmentMutations() {
  const queryClient = useQueryClient()

  const createAppointment = useMutation({
    mutationFn: (data: CreatePublicAppointmentPayload) =>
      publicAppointmentsApi.createAppointment(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: publicAppointmentKeys.all })
      toast.success('Cita solicitada exitosamente', {
        position: 'top-right',
      })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Error al solicitar la cita', {
        position: 'top-right',
      })
    },
  })

  const cancelAppointment = useMutation({
    mutationFn: ({ id, documentNumber }: { id: string | number; documentNumber: string }) =>
      publicAppointmentsApi.cancelAppointment(id, documentNumber),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: publicAppointmentKeys.all })
      toast.success('Cita cancelada exitosamente', {
        position: 'top-right',
      })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Error al cancelar la cita', {
        position: 'top-right',
      })
    },
  })

  return {
    createAppointment,
    cancelAppointment,
    isCreating: createAppointment.isPending,
    isCancelling: cancelAppointment.isPending,
  }
}
