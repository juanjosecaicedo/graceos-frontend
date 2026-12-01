import { CrudApi } from "@/lib/api/CrudApi";
import {
  CheckInResponse,
  EventRegistrationResource,
  EventRegistrationsCollection,
  EventRegistrationFilters,
  EventRegistrationCreateData,
  EventRegistrationUpdateData,
} from "@/modules/events/types";

type RegistrationEnvelope =
  | EventRegistrationResource
  | { data: EventRegistrationResource };

function unwrapRegistration(res: RegistrationEnvelope): EventRegistrationResource {
  return "attributes" in res ? res : res.data;
}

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

  override async get(id: string | number): Promise<EventRegistrationResource> {
    const res = await this.request<RegistrationEnvelope>(`event-registrations/${id}`, {
      method: 'GET',
    });
    return unwrapRegistration(res);
  }

  override async create(data: EventRegistrationCreateData): Promise<EventRegistrationResource> {
    const res = await this.request<RegistrationEnvelope>('event-registrations', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return unwrapRegistration(res);
  }

  override async update(
    id: string | number,
    data: Partial<EventRegistrationUpdateData>,
  ): Promise<EventRegistrationResource> {
    const res = await this.request<RegistrationEnvelope>(`event-registrations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return unwrapRegistration(res);
  }

  async checkIn(code: string): Promise<CheckInResponse> {
    return await this.request<CheckInResponse>(
      `event-registrations/check-in/${encodeURIComponent(code)}`,
      { method: 'POST' },
    );
  }

  async checkInById(id: string | number): Promise<CheckInResponse> {
    return await this.request<CheckInResponse>(`event-registrations/${id}/check-in`, {
      method: 'POST',
    });
  }

  async recordPayment(
    id: string | number,
    data: { amount: number; notes?: string },
  ): Promise<EventRegistrationResource> {
    const res = await this.request<RegistrationEnvelope>(
      `event-registrations/${id}/payment`,
      { method: 'POST', body: JSON.stringify(data) },
    );
    return unwrapRegistration(res);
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
