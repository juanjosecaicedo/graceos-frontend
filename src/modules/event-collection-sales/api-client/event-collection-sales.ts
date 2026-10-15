import { CrudApi } from "@/lib/api/CrudApi";
import {
  EventCollectionSaleResource,
  EventCollectionSaleCollection,
  EventCollectionSaleFilters,
  EventCollectionSaleCreateData,
  EventCollectionSaleUpdateData,
} from "@/modules/event-collection-sales/types";

class EventCollectionSales extends CrudApi<
  { data: EventCollectionSaleResource },
  EventCollectionSaleCollection,
  EventCollectionSaleFilters,
  EventCollectionSaleCreateData,
  EventCollectionSaleUpdateData
> {
  constructor() {
    super("/api/", "event-collection-sales");
  }
}

export const eventCollectionSalesApi = new EventCollectionSales();
