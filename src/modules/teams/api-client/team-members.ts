import { BaseApi } from "@/lib/api/baseApi"

interface BulkCreateData {
  team_id: number
  member_ids: number[]
  is_leader: boolean
}

interface UpdateTeamMemberData {
  is_leader: boolean
}

class TeamMembersApi extends BaseApi {
  constructor() {
    super('/api')
  }

  async bulkCreate(data: BulkCreateData) {
    return this.request('/team-members/bulk', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async update(id: string, data: UpdateTeamMemberData) {
    return this.request(`/team-members/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async delete(id: string) {
    return this.request<void>(`/team-members/${id}`, { method: 'DELETE' })
  }
}

export const teamMembersApi = new TeamMembersApi()
