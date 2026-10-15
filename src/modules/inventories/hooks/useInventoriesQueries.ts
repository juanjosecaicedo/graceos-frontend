import { inventoriesApi } from "@/modules/inventories/api-client/inventories";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { InventoriesCollection, InventoryResource, Filters } from "../types";
import { inventoryKeys } from "../types/inventory-keys";
import { ApiError } from "@/types/Api";

export const useInventories = (
  filters: Filters,
  options?: Omit<UseQueryOptions<InventoriesCollection, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: inventoryKeys.list(filters),
    queryFn: () => inventoriesApi.index(filters),
    meta: {
      tags: ['inventories', 'lists'],
      errorMessage: 'Error al obtener el inventario'
    },
    ...options
  });
};

export const useInventory = (
  id: string | number,
  options?: Omit<UseQueryOptions<{ data: InventoryResource }, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: inventoryKeys.detail(id),
    queryFn: () => inventoriesApi.get(id),
    enabled: !!id,
    meta: {
      tags: ['inventories', 'detail'],
      errorMessage: 'Error al obtener el activo'
    },
    ...options
  });
};
