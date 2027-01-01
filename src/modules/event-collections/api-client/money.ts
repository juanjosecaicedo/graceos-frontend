import { BaseApi } from "@/lib/api/baseApi";
import type { ActivityAttributes, PaymentData, SaleData } from "../types/money";

/** Las ventas y los pagos no se editan ni se borran: se anulan. */
class CollectionMoneyApi extends BaseApi {
  constructor() {
    super("/api");
  }

  sell(data: SaleData) {
    return this.request("/event-collection-sales", { method: "POST", body: JSON.stringify(data) });
  }

  pay(data: PaymentData) {
    return this.request("/event-collection-payments", { method: "POST", body: JSON.stringify(data) });
  }

  void({ kind, record_id }: Pick<ActivityAttributes, "kind" | "record_id">) {
    const resource = kind === "sale" ? "event-collection-sales" : "event-collection-payments";
    return this.request(`/${resource}/${record_id}/void`, { method: "POST" });
  }
}

export const collectionMoneyApi = new CollectionMoneyApi();
