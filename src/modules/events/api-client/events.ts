import { CrudApi } from "@/lib/api/CrudApi";
import { Event, Root, Filters, EventCreateData, EventUpdateData } from "@/types/events";

class Events extends CrudApi<{ data: Event }, Root, Filters, EventCreateData, EventUpdateData> {
  constructor() {
    super('/api/', 'events');
  }
}

export const eventsApi = new Events();