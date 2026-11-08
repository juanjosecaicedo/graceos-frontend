import { CrudApi } from "@/lib/api/CrudApi";
import {
  EventCollectionResource,
  EventCollectionCollection,
  EventCollectionFilters,
  EventCollectionCreateData,
  EventCollectionUpdateData,
  EventCollectionStats,
} from "@/modules/event-collections/types";

class EventCollections extends CrudApi<
  { data: EventCollectionResource },
  EventCollectionCollection,
  EventCollectionFilters,
  EventCollectionCreateData,
  EventCollectionUpdateData
> {
  constructor() {
    super("/api/", "event-collections");
  }

  async getStats(id: number | string): Promise<EventCollectionStats> {
    return this.request<EventCollectionStats>(`event-collections/${id}/stats`, {
      method: "GET",
    });
  }
}

export const eventCollectionsApi = new EventCollections();
