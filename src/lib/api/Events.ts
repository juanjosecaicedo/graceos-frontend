import {BaseApi} from "@/lib/api/baseApi";
import {Event as AppEvent, EventCreateData, EventFilters, EventUpdateData, Root, RootStatistics} from "@/types/events";
import type {EventFormData} from "@/lib/validations";

class Events extends BaseApi {

  async getEvents(filters: EventFilters) {
    const params = this.createQueryStringFromFilters(filters);
    return await this.request<Root>(`/events/?${params}`, {method: 'GET'})
  }

  async getEventItem(id: string | number): Promise<AppEvent> {
    return await this.request<AppEvent>(`/events/${id}`, {method: 'GET'})
  }

  async createEvent(item: EventCreateData): Promise<AppEvent> {
    return await this.request<AppEvent>(`/events`, {
      method: 'POST',
      body: JSON.stringify(item),
    })
  }

  async updateEvent(id: string | number, data: Partial<EventUpdateData>): Promise<AppEvent> {
    return await this.request<AppEvent>(`/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deleteEvent(id: string | number): Promise<void> {
    return await this.request<void>(`/events/${id}`, {method: 'DELETE'})
  }

  async getStatistics(): Promise<RootStatistics> {
    return await this.request<RootStatistics>(`/events/statistics`, {method: 'GET'})
  }
}

export const eventsApi = new Events('/api')