import { VolunteerEnrollmentFilters } from "@/modules/volunteer-enrollments/types"

export const volunteerEnrollmentKeys = {
  all: ['volunteer-enrollments'] as const,
  lists: () => ['volunteer-enrollments', 'lists'] as const,
  list: (filters: VolunteerEnrollmentFilters) => ['volunteer-enrollments', 'lists', filters] as const,
  details: () => ['volunteer-enrollments', 'detail'] as const,
  detail: (id: string | number) => ['volunteer-enrollments', 'detail', id] as const,
}
