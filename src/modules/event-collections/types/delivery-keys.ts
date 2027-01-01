import type { DeliveryMethodFilters } from "./delivery";

const ALL = "church-delivery-methods";

export const deliveryKeys = {
  all: [ALL] as const,
  lists: () => [ALL, "lists"] as const,
  list: (filters: DeliveryMethodFilters) => [ALL, "lists", filters] as const,
  detail: (id: string) => [ALL, "detail", id] as const,
};
