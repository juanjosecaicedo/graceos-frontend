import { CrudApi } from "@/lib/api/CrudApi";
import {
  EventCollectionResource,
  EventCollectionCollection,
  EventCollectionFilters,
  EventCollectionCreateData,
  EventCollectionUpdateData,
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
}

export const eventCollectionsApi = new EventCollections();
