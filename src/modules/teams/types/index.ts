import type { ApiCollection, ApiResource } from "@/types/Api"

export interface TeamMemberAttributes {
  team_id: number
  member_id: number
  is_leader: boolean
  member: {
    data: {
      first_name: string
      last_name: string
      email: string | null
      phone?: string | null
      avatar_url?: string | null
      color: string
    }
  }
  created_at: string
  updated_at: string
}

export type TeamMemberResource = ApiResource<TeamMemberAttributes>
export type TeamMembersCollection = ApiCollection<TeamMemberAttributes>

export interface TeamAttributes {
  name: string
  color: string
  church_id: number
  church: {
    data: {
      name: string
      address: string
      email?: string | null
    }
  }
  leaders?: TeamMemberResource[]
  preview_members?: TeamMemberResource[]
  members_count?: number
  leaders_count?: number
  created_at: string
  updated_at: string
}

export type TeamResource = ApiResource<TeamAttributes>
export type TeamsCollection = ApiCollection<TeamAttributes>
export interface TeamResponse { data: TeamResource }

export interface Filters {
  page?: number
  per_page?: number
  search?: string
  church_id?: number
  without_leader?: boolean
  [key: string]: unknown
}

export interface TeamRosterFilters {
  search?: string
  is_leader?: boolean
  per_page?: number
  [key: string]: unknown
}

export interface TeamStatistics {
  total_teams: number
  churches: number
  assignments: number
  people: number
  leaders: number
  teams_with_leader: number
  teams_without_leader: number
}

export interface CreateTeamData {
  name: string
  color: string
  church_id: number | undefined
}

export interface UpdateTeamData extends Partial<CreateTeamData> {
  id: string | number
}

export interface AddTeamMembersData {
  team_id: number
  member_ids: number[]
  is_leader: boolean
}
