import { CrudApi } from "@/lib/api/CrudApi";
import { Event as EventType, Root, EventFilters, EventCreateData, EventUpdateData, RootStatistics } from "@/modules/events/types";


class Events extends CrudApi<{ data: EventType }, Root, EventFilters, EventCreateData, EventUpdateData> {
  constructor() {
    super('/api/', 'events');
  }

  async getStatistics(): Promise<RootStatistics> {
    return await this.request<RootStatistics>('events/statistics', {
      method: 'GET',
    })
  }

  // Notification Recipients Methods
  async getDistricts(): Promise<{ data: any[] }> {
    return await this.request<{ data: any[] }>('events/recipients/districts', {
      method: 'GET',
    })
  }

  async getDistrictCoordinators(): Promise<{ data: any[] }> {
    return await this.request<{ data: any[] }>('events/recipients/district-coordinators', {
      method: 'GET',
    })
  }

  async getMembers(): Promise<{ data: any[] }> {
    return await this.request<{ data: any[] }>('events/recipients/members', {
      method: 'GET',
    })
  }

  async getChurches(): Promise<{ data: any[] }> {
    return await this.request<{ data: any[] }>('events/recipients/churches', {
      method: 'GET',
    })
  }

  async getTeams(): Promise<{ data: any[] }> {
    return await this.request<{ data: any[] }>('events/recipients/teams', {
      method: 'GET',
    })
  }

  async getTeamLeaders(): Promise<{ data: any[] }> {
    return await this.request<{ data: any[] }>('events/recipients/team-leaders', {
      method: 'GET',
    })
  }

  async getChurchLeaders(): Promise<{ data: any[] }> {
    return await this.request<{ data: any[] }>('events/recipients/church-leaders', {
      method: 'GET',
    })
  }

  async getShepherds(): Promise<{ data: any[] }> {
    return await this.request<{ data: any[] }>('events/recipients/shepherds', {
      method: 'GET',
    })
  }
}

export const eventsApi = new Events();