import { CrudApi } from "@/lib/api/CrudApi";
import {
  EventResource,
  EventsCollection,
  EventFilters,
  EventCreateData,
  EventUpdateData,
  RootStatistics,
  EventPlanningData,
  EventPlanningFilters,
  CheckConflictsData,
  CheckConflictsResponse,
} from "@/modules/events/types";

type EventEnvelope = EventResource | { data?: EventResource; event?: EventResource };

function unwrapEvent(res: EventEnvelope): EventResource {
  if ("attributes" in res) return res;
  return (res.event ?? res.data) as EventResource;
}

class Events extends CrudApi<EventResource, EventsCollection, EventFilters, EventCreateData, EventUpdateData> {
  constructor() {
    super('/api/', 'events');
  }

  override async get(id: string | number): Promise<EventResource> {
    const res = await this.request<EventEnvelope>(`events/${id}`, { method: 'GET' });
    return unwrapEvent(res);
  }

  override async create(data: EventCreateData): Promise<EventResource> {
    const res = await this.request<EventEnvelope>('events', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return unwrapEvent(res);
  }

  override async update(id: string | number, data: Partial<EventUpdateData>): Promise<EventResource> {
    const res = await this.request<EventEnvelope>(`events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return unwrapEvent(res);
  }

  async getStatistics(churchId?: number): Promise<RootStatistics> {
    const endpoint = churchId ? `events/statistics?church_id=${churchId}` : 'events/statistics';
    return await this.request<RootStatistics>(endpoint, { method: 'GET' });
  }

  async getPlanning(filters: EventPlanningFilters = {}): Promise<{ data: EventPlanningData }> {
    const params = new URLSearchParams();
    if (filters.year) params.append('year', filters.year.toString());
    if (filters.church_id) params.append('church_id', filters.church_id.toString());
    if (filters.status) params.append('status', filters.status);
    if (filters.category) params.append('category', filters.category);
    if (filters.only_conflicts !== undefined) params.append('only_conflicts', String(filters.only_conflicts));
    if (filters.include_drafts !== undefined) params.append('include_drafts', String(filters.include_drafts));

    const qs = params.toString();
    const endpoint = qs ? `events/planning?${qs}` : 'events/planning';
    return await this.request<{ data: EventPlanningData }>(endpoint, { method: 'GET' });
  }

  async publishPlanning(data: { church_id: number; year: number; event_ids?: number[] }): Promise<{ message: string; published_count: number }> {
    return await this.request<{ message: string; published_count: number }>('events/planning/publish', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async clearPlanningDrafts(data: { church_id: number; year: number; event_ids?: number[] }): Promise<{ message: string; cleared_count: number }> {
    return await this.request<{ message: string; cleared_count: number }>('events/planning/drafts', {
      method: 'DELETE',
      body: JSON.stringify(data),
    });
  }

  async checkConflicts(data: CheckConflictsData): Promise<CheckConflictsResponse> {
    return await this.request<CheckConflictsResponse>('events/check-conflicts', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
}

export const eventsApi = new Events();
