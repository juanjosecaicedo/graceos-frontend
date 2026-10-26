import { Filters, MaintenanceFilters } from "./index";

export const inventoryKeys = {
  all: ['inventories'] as const,
  lists: () => ['inventories', 'lists'] as const,
  list: (filters?: Filters) => ['inventories', 'lists', filters] as const,
  details: () => ['inventories', 'detail'] as const,
  detail: (id: string | number) => ['inventories', 'detail', String(id)] as const,
  maintenances: (inventoryId: string | number) => ['inventories', String(inventoryId), 'maintenances'] as const,
  maintenanceList: (inventoryId: string | number, filters?: MaintenanceFilters) =>
    ['inventories', String(inventoryId), 'maintenances', 'list', filters] as const,
  tasks: (inventoryId: string | number) => ['inventories', String(inventoryId), 'tasks'] as const,
};
