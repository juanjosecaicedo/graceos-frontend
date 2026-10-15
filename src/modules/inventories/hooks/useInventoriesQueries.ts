import { inventoriesApi } from "@/modules/inventories/api-client/inventories";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { InventoriesCollection, Filters } from "../types";
import { ApiError } from "@/types/Api";

export const useInventories = (
  filters: Filters,
  options?: Omit<UseQueryOptions<InventoriesCollection, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['inventories', 'index', filters],
    queryFn: () => inventoriesApi.index(filters),
    meta: {
      tags: ['inventories'],
      errorMessage: 'Error al obtener el inventario'
    },
    ...options
  })
}
