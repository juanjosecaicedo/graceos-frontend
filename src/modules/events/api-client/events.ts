import { CrudApi } from "@/lib/api/CrudApi";
import { EventResource, EventsCollection, EventFilters, EventCreateData, EventUpdateData, RootStatistics } from "@/modules/events/types";
import { ApiResource } from "@/types/Api";

export interface DistrictAttributes {
  name: string
  description: string | null
  created_at: string
  updated_at: string
}

export interface RecipientMemberAttributes {
  id: number
  first_name: string
  last_name: string
  color: string
  email: string
}

export interface RecipientChurchAttributes {
  id: number
  name: string
  color: string
  type: string
}

export interface RecipientTeamAttributes {
  id: number
  name: string
  color: string
}

export type DistrictResource = ApiResource<DistrictAttributes>
export type RecipientMemberResource = ApiResource<RecipientMemberAttributes>
export type RecipientChurchResource = ApiResource<RecipientChurchAttributes>
export type RecipientTeamResource = ApiResource<RecipientTeamAttributes>

export interface RecipientsResponse<T> {
  data: ApiResource<T>[]
}


class Events extends CrudApi<EventResource, EventsCollection, EventFilters, EventCreateData, EventUpdateData> {
  constructor() {
    super('/api/', 'events');
  }

  async getStatistics(): Promise<RootStatistics> {
    return await this.request<RootStatistics>('events/statistics', { method: 'GET' })
  }

  async getDistricts(): Promise<RecipientsResponse<DistrictAttributes>> {
    return await this.request<RecipientsResponse<DistrictAttributes>>('recipients?type=districts', { method: 'GET' })
  }

  async getDistrictCoordinators(): Promise<RecipientsResponse<RecipientMemberAttributes>> {
    return await this.request<RecipientsResponse<RecipientMemberAttributes>>('recipients?type=district_coordinators', { method: 'GET' })
  }

  async getMembers(): Promise<RecipientsResponse<RecipientMemberAttributes>> {
    return await this.request<RecipientsResponse<RecipientMemberAttributes>>('recipients?type=members', { method: 'GET' })
  }

  async getChurches(): Promise<RecipientsResponse<RecipientChurchAttributes>> {
    return await this.request<RecipientsResponse<RecipientChurchAttributes>>('recipients?type=churches', { method: 'GET' })
  }

  async getTeams(): Promise<RecipientsResponse<RecipientTeamAttributes>> {
    return await this.request<RecipientsResponse<RecipientTeamAttributes>>('recipients?type=teams', { method: 'GET' })
  }

  async getTeamLeaders(): Promise<RecipientsResponse<RecipientMemberAttributes>> {
    return await this.request<RecipientsResponse<RecipientMemberAttributes>>('recipients?type=team_leaders', { method: 'GET' })
  }

  async getChurchLeaders(): Promise<RecipientsResponse<RecipientMemberAttributes>> {
    return await this.request<RecipientsResponse<RecipientMemberAttributes>>('recipients?type=church_leaders', { method: 'GET' })
  }

  async getShepherds(): Promise<RecipientsResponse<RecipientMemberAttributes>> {
    return await this.request<RecipientsResponse<RecipientMemberAttributes>>('recipients?type=shepherds', { method: 'GET' })
  }
}

export const eventsApi = new Events();
