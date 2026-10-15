import { useQuery, UseQueryOptions } from "@tanstack/react-query"
import { ApiError } from "@/types/Api"
import { volunteerEnrollmentsApi } from "@/modules/volunteer-enrollments/api-client/volunteer-enrollments"
import { volunteerEnrollmentKeys } from "@/modules/volunteer-enrollments/types/volunteer-enrollment-keys"
import { VolunteerEnrollmentsCollection, VolunteerEnrollmentFilters } from "@/modules/volunteer-enrollments/types"

export const useVolunteerEnrollments = (
  filters: VolunteerEnrollmentFilters,
  options?: Omit<UseQueryOptions<VolunteerEnrollmentsCollection, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: volunteerEnrollmentKeys.list(filters),
    queryFn: () => volunteerEnrollmentsApi.index(filters),
    enabled: !!filters.volunteer_opportunity_id || !!filters.member_id,
    meta: {
      tags: ['volunteer-enrollments', 'lists'],
      errorMessage: 'Error al cargar las vinculaciones de voluntariado',
    },
    staleTime: 0,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    ...options,
  })
}
