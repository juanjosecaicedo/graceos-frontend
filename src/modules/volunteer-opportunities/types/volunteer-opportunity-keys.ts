import { VolunteerOpportunityFilters } from "@/modules/volunteer-opportunities/types"

export const volunteerOpportunityKeys = {
  all: ['volunteer-opportunities'] as const,
  lists: () => ['volunteer-opportunities', 'lists'] as const,
  list: (filters: VolunteerOpportunityFilters) => ['volunteer-opportunities', 'lists', filters] as const,
  details: () => ['volunteer-opportunities', 'detail'] as const,
  detail: (id: string | number) => ['volunteer-opportunities', 'detail', id] as const,
  settings: () => ['volunteer-opportunities', 'settings'] as const,
}
