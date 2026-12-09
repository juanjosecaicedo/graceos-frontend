import { BaseApi } from "@/lib/api/baseApi"
import type { AddTeamMembersData } from "@/modules/teams/types"

class TeamMembersApi extends BaseApi {
  constructor() {
    super('/api')
  }

  async bulkCreate(data: AddTeamMembersData) {
    return this.request('/team-members/bulk', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async update(id: string, data: { is_leader: boolean }) {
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
