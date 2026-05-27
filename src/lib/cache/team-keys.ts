import type { Filters } from "@/modules/teams/types"

export const teamKeys = {
  all: ['teams'] as const,
  lists: () => ['teams', 'lists'] as const,
  list: (filters: Filters) => ['teams', 'lists', filters] as const,
  details: () => ['teams', 'detail'] as const,
  detail: (id: string | number) => ['teams', 'detail', id] as const,
  availableMembers: (churchId?: number | null) => ['teams', 'available-members', churchId] as const,
}
