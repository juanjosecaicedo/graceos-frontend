import { CrudApi } from "@/lib/api/CrudApi";
import type { ItemData, ItemFilters, ItemResource, ItemsPage } from "../types/inventory";

class CollectionItemsApi extends CrudApi<{ data: ItemResource }, ItemsPage, ItemFilters, ItemData, ItemData> {
  constructor() {
    super("/api", "/event-collection-items");
  }
}

export const collectionItemsApi = new CollectionItemsApi();
