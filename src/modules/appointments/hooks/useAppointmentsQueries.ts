import { useQuery, useInfiniteQuery, UseQueryOptions } from '@tanstack/react-query'
import { appointmentsApi } from '@/modules/appointments/api-client/appointments'
import {
  AppointmentResource,
  AppointmentsCollection,
  AppointmentCategoriesCollection,
  AppointmentSettings,
  AppointmentFilters,
  AppointmentCategoryFilters,
  AvailableAssignee,
} from '@/modules/appointments/types'
import { ApiError } from '@/types/Api'

export const useAppointments = (
  filters: AppointmentFilters,
  options?: Omit<UseQueryOptions<AppointmentsCollection, ApiError>, 'queryKey'>
) =>
  useQuery({
    queryKey: ['appointments', 'index', filters],
    queryFn: () => appointmentsApi.index(filters),
    meta: { tags: ['appointments'], errorMessage: 'Error al obtener las citas' },
    ...options,
  })

export const useAppointment = (
  id: string | number,
  options?: Omit<UseQueryOptions<{ data: AppointmentResource }, ApiError>, 'queryKey'>
) =>
  useQuery({
    queryKey: ['appointments', 'show', id],
    queryFn: () => appointmentsApi.get(id),
    enabled: !!id,
    meta: { tags: ['appointments'], errorMessage: 'Error al obtener la cita' },
    ...options,
  })

export const useAppointmentCategories = (
  filters: AppointmentCategoryFilters = {},
  options?: Omit<UseQueryOptions<AppointmentCategoriesCollection, ApiError>, 'queryKey'>
) =>
  useQuery({
    queryKey: ['appointment-categories', 'index', filters],
    queryFn: () => appointmentsApi.getCategories(filters),
    meta: { tags: ['appointment-categories'], errorMessage: 'Error al obtener las categorías' },
    ...options,
  })

export const useInfiniteAppointmentCategories = (
  filters: AppointmentCategoryFilters = {},
  options?: { enabled?: boolean }
) =>
  useInfiniteQuery({
    queryKey: ['appointment-categories', 'infinite', filters],
    queryFn: ({ pageParam = 1 }) =>
      appointmentsApi.getCategories({
        ...filters,
        page: pageParam as number,
        per_page: (filters.perPage as number) || 15,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const currentPage = lastPage.meta?.current_page || 1
      const lastPageNum = lastPage.meta?.last_page || 1
      return currentPage < lastPageNum ? currentPage + 1 : undefined
    },
    ...options,
  })

export const useAppointmenPublicCategories = (
  options?: Omit<UseQueryOptions<AppointmentCategoriesCollection, ApiError>, 'queryKey'>
) =>
  useQuery({
    queryKey: ['appointment-categories', 'public'],
    queryFn: () => appointmentsApi.getCategoriesPublic(),
    meta: { tags: ['appointment-categories'], errorMessage: 'Error al obtener las categorías' },
    ...options,
  })

export const useAppointmentSettings = (
  options?: Omit<UseQueryOptions<AppointmentSettings, ApiError>, 'queryKey'>
) =>
  useQuery({
    queryKey: ['appointment-settings'],
    queryFn: () => appointmentsApi.getSettings(),
    meta: { tags: ['appointment-settings'], errorMessage: 'Error al obtener la configuración' },
    ...options,
  })

export const useAvailableAssignees = (
  church_id?: number | null,
  options?: Omit<UseQueryOptions<{ data: AvailableAssignee[] }, ApiError>, 'queryKey'>
) =>
  useQuery({
    queryKey: ['appointment-assignees', church_id ?? null],
    queryFn: () => appointmentsApi.getAvailableAssignees(church_id),
    meta: { tags: ['appointments'], errorMessage: 'Error al obtener los responsables' },
    ...options,
  })

export const useAppointmentCountByStatus = (
  options?: Omit<UseQueryOptions<{ data: { pending: number; confirmed: number; rejected: number; absent: number } }, ApiError>, 'queryKey'>
) =>
  useQuery({
    queryKey: ['appointment-count-by-status'],
    queryFn: () => appointmentsApi.countByStatus(),
    meta: { tags: ['appointments'], errorMessage: 'Error al obtener el conteo de citas' },
    ...options,
  })