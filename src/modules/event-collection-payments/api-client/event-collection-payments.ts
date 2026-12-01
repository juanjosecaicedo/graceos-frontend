import { CrudApi } from "@/lib/api/CrudApi";
import {
  EventCollectionPaymentResource,
  EventCollectionPaymentCollection,
  EventCollectionPaymentFilters,
  EventCollectionPaymentCreateData,
  EventCollectionPaymentUpdateData,
} from "@/modules/event-collection-payments/types";

class EventCollectionPayments extends CrudApi<
  { data: EventCollectionPaymentResource },
  EventCollectionPaymentCollection,
  EventCollectionPaymentFilters,
  EventCollectionPaymentCreateData,
  EventCollectionPaymentUpdateData
> {
  constructor() {
    super("/api/", "event-collection-payments");
  }
}

export const eventCollectionPaymentsApi = new EventCollectionPayments();
