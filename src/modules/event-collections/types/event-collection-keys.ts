import type { CollectionFilters } from "./index";
import type { ActivityFilters } from "./money";
import type { OrderFilters } from "./orders";

const ALL = "event-collections";

export const collectionKeys = {
  all: [ALL] as const,
  lists: () => [ALL, "lists"] as const,
  list: (filters: CollectionFilters) => [ALL, "lists", filters] as const,
  /** Todo lo de un recaudo cuelga de aquí: una venta cambia dinero, inventario y ventas. */
  detail: (id: string) => [ALL, "detail", id] as const,
  summary: (id: string) => [ALL, "detail", id, "summary"] as const,
  statistics: (id: string) => [ALL, "detail", id, "statistics"] as const,
  items: (id: string) => [ALL, "detail", id, "items"] as const,
  movements: (id: string) => [ALL, "detail", id, "movements"] as const,
  orders: (id: string, filters: OrderFilters) => [ALL, "detail", id, "orders", filters] as const,
  activity: (id: string, filters: ActivityFilters) => [ALL, "detail", id, "activity", filters] as const,
};
