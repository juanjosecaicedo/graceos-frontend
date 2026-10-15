import {InventoryFilters} from "@/types/InventoryItem";

export const inventoryKeys = {
  all: ['inventory'] as const,

  //List of keys for inventory
  lists: () => [...inventoryKeys.all, 'list'] as const,
  list: (filters: InventoryFilters) => [...inventoryKeys.lists(), filters] as const,

  details: () => [...inventoryKeys.all, 'detail'] as const,
  detail: (id: string) => [...inventoryKeys.details(), id] as const,

  statistics: () => [...inventoryKeys.all, 'statistics'] as const,

  members: () => ['members'] as const,

  codes: () => [...inventoryKeys.all, 'codes'] as const,
  code: (category: string) => [...inventoryKeys.codes(), category] as const,

} as const;