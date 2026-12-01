import { CrudApi } from "@/lib/api/CrudApi"
import type { TeamResource, TeamsCollection, Filters, CreateTeamData, UpdateTeamData } from "@/modules/teams/types"

class TeamsApi extends CrudApi<TeamResource, TeamsCollection, Filters, CreateTeamData, UpdateTeamData> {
  constructor() {
    super('/api', '/teams')
  }

  override async index(filters?: Filters): Promise<TeamsCollection> {
    const params = new URLSearchParams()
    if (filters?.page) params.set('page', String(filters.page))
    if (filters?.per_page) params.set('per_page', String(filters.per_page))
    if (filters?.search) params.set('search', filters.search)
    if (filters?.church_id) params.set('church_id', String(filters.church_id))

    const qs = params.toString()
    return this.request<TeamsCollection>(`${this.resourcePath}${qs ? `?${qs}` : ''}`)
  }
}

export const teamApi = new TeamsApi()
