import type {
  Event as AppEvent,
  EventCreateData,
  EventFilters,
  EventUpdateData,
  Root as EventRoot,
  RootStatistics,
} from '@/types/events'
import {CrudApi} from "@/lib/api/CrudApi";

class EventsApi extends CrudApi<
  AppEvent,
  EventRoot,
  EventFilters,
  EventCreateData,
  EventUpdateData
> {
  constructor(baseUrl: string) {
    super(baseUrl, '/events')
  }

  // Solo métodos específicos de eventos
  async getStatistics(): Promise<RootStatistics> {
    return await this.request<RootStatistics>('/events/statistics', {
      method: 'GET',
    })
  }
}

export const eventsApi = new EventsApi('/api')