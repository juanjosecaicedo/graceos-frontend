import { Filters } from "./index";

export const inventoryKeys = {
  all: ['inventories'] as const,
  lists: () => ['inventories', 'lists'] as const,
  list: (filters?: Filters) => ['inventories', 'lists', filters] as const,
  details: () => ['inventories', 'detail'] as const,
  detail: (id: string | number) => ['inventories', 'detail', String(id)] as const,
};
