import { CrudApi } from "@/lib/api/CrudApi";
import type { DeliveryMethodData, DeliveryMethodFilters, DeliveryMethodResource, DeliveryMethodsPage } from "../types/delivery";

class DeliveryMethodsApi extends CrudApi<{ data: DeliveryMethodResource }, DeliveryMethodsPage, DeliveryMethodFilters, DeliveryMethodData, DeliveryMethodData> {
  constructor() {
    super("/api", "/church-delivery-methods");
  }
}

export const deliveryMethodsApi = new DeliveryMethodsApi();
