import { CrudApi } from "@/lib/api/CrudApi";
import { EventResource, EventsCollection, EventFilters, EventCreateData, EventUpdateData, RootStatistics } from "@/modules/events/types";

class Events extends CrudApi<EventResource, EventsCollection, EventFilters, EventCreateData, EventUpdateData> {
  constructor() {
    super('/api/', 'events');
  }

  async getStatistics(): Promise<RootStatistics> {
    return await this.request<RootStatistics>('events/statistics', { method: 'GET' })
  }
}

export const eventsApi = new Events();
