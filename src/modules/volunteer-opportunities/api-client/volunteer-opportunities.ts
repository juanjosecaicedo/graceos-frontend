import { CrudApi } from "@/lib/api/CrudApi"
import {
  VolunteerOpportunityResponse,
  VolunteerOpportunitiesCollection,
  VolunteerOpportunityFilters,
  VolunteerOpportunityCreateData,
  VolunteerOpportunityUpdateData,
  VolunteerOpportunitySettings,
} from "@/modules/volunteer-opportunities/types"

class VolunteerOpportunitiesApi extends CrudApi<
  VolunteerOpportunityResponse,
  VolunteerOpportunitiesCollection,
  VolunteerOpportunityFilters,
  VolunteerOpportunityCreateData,
  VolunteerOpportunityUpdateData
> {
  constructor() {
    super('/api/', 'volunteer-opportunities')
  }

  async getSettings(): Promise<VolunteerOpportunitySettings> {
    const response = await this.request<{ data: VolunteerOpportunitySettings }>('volunteer-opportunities/settings', { method: 'GET' })
    return response.data
  }

  async updateSettings(data: Partial<VolunteerOpportunitySettings>): Promise<VolunteerOpportunitySettings> {
    const response = await this.request<{ data: VolunteerOpportunitySettings }>('volunteer-opportunities/settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    })
    return response.data
  }
}

export const volunteerOpportunitiesApi = new VolunteerOpportunitiesApi()
