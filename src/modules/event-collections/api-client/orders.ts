import { BaseApi } from "@/lib/api/baseApi";
import type { FulfillData, OrderFilters, OrdersPage } from "../types/orders";

class CollectionOrdersApi extends BaseApi {
  constructor() {
    super("/api");
  }

  list(collectionId: string, filters: OrderFilters) {
    return this.request<OrdersPage>(`/event-collections/${collectionId}/orders?${this.createQueryStringFromFilters(filters)}`);
  }

  fulfill(id: string, data: FulfillData) {
    return this.request(`/event-collection-orders/${id}/fulfill`, { method: "POST", body: JSON.stringify(data) });
  }

  cancel(id: string) {
    return this.request(`/event-collection-orders/${id}/cancel`, { method: "POST" });
  }
}

export const collectionOrdersApi = new CollectionOrdersApi();
