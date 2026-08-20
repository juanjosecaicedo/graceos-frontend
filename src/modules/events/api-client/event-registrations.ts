import { CrudApi } from "@/lib/api/CrudApi";
import {
  EventRegistrationResource,
  EventRegistrationsCollection,
  EventRegistrationFilters,
  EventRegistrationCreateData,
  EventRegistrationUpdateData,
} from "@/modules/events/types";

class EventRegistrations extends CrudApi<
  EventRegistrationResource,
  EventRegistrationsCollection,
  EventRegistrationFilters,
  EventRegistrationCreateData,
  EventRegistrationUpdateData
> {
  constructor() {
    super('/api/', 'event-registrations');
  }

  async checkIn(code: string): Promise<EventRegistrationResource> {
    return await this.request<EventRegistrationResource>(`event-registrations/check-in/${encodeURIComponent(code)}`, {
      method: 'POST',
    });
  }

  async recordPayment(
    id: string | number,
    data: { amount: number; notes?: string }
  ): Promise<EventRegistrationResource> {
    return await this.request<EventRegistrationResource>(`event-registrations/${id}/payment`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async exportRegistrations(filters: EventRegistrationFilters): Promise<Blob> {
    const queryParams = new URLSearchParams({ entity: 'event_registrations' });
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, String(value));
      }
    });

    const response = await fetch(`/api/export?${queryParams.toString()}`);
    if (!response.ok) {
      throw new Error('Export error');
    }
    return await response.blob();
  }
}

export const eventRegistrationsApi = new EventRegistrations();
