import { CrudApi } from "@/lib/api/CrudApi";
import {
  EventCollectionItemResource,
  EventCollectionItemCollection,
  EventCollectionItemFilters,
  EventCollectionItemCreateData,
  EventCollectionItemUpdateData,
} from "@/modules/event-collection-items/types";

class EventCollectionItems extends CrudApi<
  { data: EventCollectionItemResource },
  EventCollectionItemCollection,
  EventCollectionItemFilters,
  EventCollectionItemCreateData,
  EventCollectionItemUpdateData
> {
  constructor() {
    super("/api/", "event-collection-items");
  }
}

export const eventCollectionItemsApi = new EventCollectionItems();
