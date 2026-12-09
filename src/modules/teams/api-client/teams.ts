import { CrudApi } from "@/lib/api/CrudApi"
import type {
  TeamResponse, TeamsCollection, Filters, CreateTeamData, UpdateTeamData,
  TeamStatistics, TeamMembersCollection, TeamRosterFilters,
} from "@/modules/teams/types"

const toQuery = (values: Record<string, unknown>) => {
  const params = new URLSearchParams()
  Object.entries(values).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '' || value === false) return
    params.set(key, value === true ? '1' : String(value))
  })
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

class TeamsApi extends CrudApi<TeamResponse, TeamsCollection, Filters, CreateTeamData, UpdateTeamData> {
  constructor() {
    super('/api', '/teams')
  }

  override async index(filters?: Filters): Promise<TeamsCollection> {
    return this.request<TeamsCollection>(`${this.resourcePath}${toQuery({ ...filters })}`)
  }

  async statistics(churchId?: number) {
    return this.request<{ data: TeamStatistics }>(`${this.resourcePath}/statistics${toQuery({ church_id: churchId })}`)
  }

  async roster(id: string | number, filters: TeamRosterFilters & { page?: number }) {
    const { is_leader, ...rest } = filters
    const leader = is_leader === undefined ? undefined : is_leader ? '1' : '0'
    return this.request<TeamMembersCollection>(`${this.resourcePath}/${id}/members${toQuery({ ...rest, is_leader: leader })}`)
  }

  async memberIds(id: string | number) {
    return this.request<{ data: number[] }>(`${this.resourcePath}/${id}/member-ids`)
  }
}

export const teamApi = new TeamsApi()
