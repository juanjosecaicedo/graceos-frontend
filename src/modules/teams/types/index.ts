import type { ApiCollection, ApiResource } from "@/types/Api"

export interface TeamMemberData {
  id: string
  type: string
  attributes: {
    team_id: number
    member_id: number
    is_leader: boolean
    member: {
      data: {
        first_name: string
        last_name: string
        email: string
        color: string
      }
    }
  }
}

export interface TeamAttributes {
  name: string
  color: string
  church_id: number
  apk_url?: string | null
  members: TeamMemberData[]
  church: {
    data: {
      name: string
      address: string
      email?: string | null
    }
  }
  created_at: string
  updated_at: string
}

export type TeamResource = ApiResource<TeamAttributes>
export type TeamsCollection = ApiCollection<TeamAttributes>

export interface Filters {
  page?: number
  per_page?: number
  search?: string
  [key: string]: unknown
}

export interface CreateTeamData {
  name: string
  color: string
  church_id: number | undefined
  apk_url?: string | null
}

export interface UpdateTeamData extends Partial<CreateTeamData> {
  id: string | number
}

export interface TeamMember {
  team_member_id: string | null
  id: string
  first_name: string
  last_name: string
  email: string | null
  color: string
  is_leader: boolean
}
