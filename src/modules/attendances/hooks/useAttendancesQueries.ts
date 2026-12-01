import { attendancesApi } from "@/modules/attendances/api-client/attendances"
import { useQuery, UseQueryOptions } from "@tanstack/react-query"
import { AttendanceResource, AttendancesCollection, Filters } from "../types"
import { ApiError } from "@/types/Api"

export const useAttendances = (
  filters: Filters,
  options?: Omit<UseQueryOptions<AttendancesCollection, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['attendances', 'index', filters],
    queryFn: () => attendancesApi.index(filters),
    meta: {
      tags: ['attendances'],
      errorMessage: 'Error al obtener las asistencias',
    },
    ...options,
  })
}

export const useAttendance = (
  id: string | number,
  options?: Omit<UseQueryOptions<{ data: AttendanceResource }, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['attendances', 'show', id],
    queryFn: () => attendancesApi.get(id),
    meta: {
      tags: ['attendances', 'show'],
      errorMessage: 'Error al obtener la asistencia',
    },
    ...options,
  })
}
