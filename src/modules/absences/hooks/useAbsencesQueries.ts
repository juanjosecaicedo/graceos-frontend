import { useQuery, UseQueryOptions } from "@tanstack/react-query"
import { ApiError } from "@/types/Api"
import { absencesApi } from "../api-client/absences"
import {
  AbsenceResource,
  AbsencesCollection,
  AbsenceFilters,
  VacationBalance,
  AbsenceStatistics,
  AbsenceSettings,
} from "../types"

export const useAbsences = (
  filters: AbsenceFilters = {},
  options?: Omit<UseQueryOptions<AbsencesCollection, ApiError>, "queryKey">
) =>
  useQuery({
    queryKey: ["absences", "index", filters],
    queryFn: () => absencesApi.index(filters),
    ...options,
  })

export const useAbsence = (
  id: string | number,
  options?: Omit<UseQueryOptions<AbsenceResource, ApiError>, "queryKey">
) =>
  useQuery({
    queryKey: ["absences", "show", id],
    queryFn: () => absencesApi.getById(id),
    enabled: !!id,
    ...options,
  })

export const useAbsenceStatistics = (
  church_id?: number,
  options?: Omit<UseQueryOptions<AbsenceStatistics, ApiError>, "queryKey">
) =>
  useQuery({
    queryKey: ["absences", "statistics", church_id],
    queryFn: () => absencesApi.getStatistics(church_id),
    ...options,
  })

export const useVacationBalance = (
  params: {
    absentable_type?: string
    absentable_id?: number
    employee_id?: number
    pastor_id?: number
  },
  options?: Omit<UseQueryOptions<VacationBalance, ApiError>, "queryKey">
) =>
  useQuery({
    queryKey: ["absences", "vacation-balance", params],
    queryFn: () => absencesApi.getVacationBalance(params),
    enabled: !!(params.employee_id || params.pastor_id || (params.absentable_type && params.absentable_id)),
    ...options,
  })

export const useAbsenceSettings = (
  options?: Omit<UseQueryOptions<AbsenceSettings, ApiError>, "queryKey">
) =>
  useQuery({
    queryKey: ["absences", "settings"],
    queryFn: () => absencesApi.getSettings(),
    ...options,
  })

export const useAbsenceTypes = () =>
  useQuery({
    queryKey: ["absences", "types"],
    queryFn: () => absencesApi.getTypes(),
    staleTime: 1000 * 60 * 30,
  })
