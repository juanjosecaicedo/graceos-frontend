import type { Filters, TeamRosterFilters } from "@/modules/teams/types"

export const teamKeys = {
  all: ['teams'] as const,
  lists: () => ['teams', 'lists'] as const,
  list: (filters: Filters) => ['teams', 'lists', filters] as const,
  details: () => ['teams', 'detail'] as const,
  detail: (id: string | number) => ['teams', 'detail', String(id)] as const,
  statistics: (churchId?: number) => ['teams', 'statistics', churchId ?? null] as const,
  rosters: (id: string | number) => ['teams', 'roster', String(id)] as const,
  roster: (id: string | number, filters: TeamRosterFilters) => ['teams', 'roster', String(id), filters] as const,
  memberIds: (id: string | number) => ['teams', 'member-ids', String(id)] as const,
}
