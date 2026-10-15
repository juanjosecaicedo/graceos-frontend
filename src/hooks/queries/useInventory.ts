import {useQuery, UseQueryOptions} from '@tanstack/react-query'
import {InventoryFilters, InventoryItem, Member, PaginatedInventoryResponse, Statistics} from "@/types/InventoryItem";
import {ApiError} from "@/types/Api";
import {inventoryKeys} from "@/lib/cache/inventory-keys";
import {inventoryApi} from "@/lib/api/inventory";

export const useInventory = (
  filters: InventoryFilters,
  options: Omit<UseQueryOptions<PaginatedInventoryResponse, Error, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: inventoryKeys.list(filters),
    queryFn: () => inventoryApi.getInventory(filters),
    staleTime: 1000 * 60 * 5,
    meta: {
      tags: ['inventory', 'list'],
      errorMessage: 'Error al cargar el inventario'
    },
    ...options,
  })
}

export const useInventoryItem = (
  id: string,
  options?: Omit<UseQueryOptions<InventoryItem, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: inventoryKeys.detail(id),
    queryFn: () => inventoryApi.getInventoryItem(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 5, // 5 minutos - detalles individuales son más estables
    meta: {
      tags: ['inventory', 'detail'],
      errorMessage: 'Error al cargar el artículo'
    },
    ...options,
  })
}

export const useInventoryStatistics = (
  options?: Omit<UseQueryOptions<Statistics, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: inventoryKeys.statistics(),
    queryFn: () => inventoryApi.getStatistics(),
    staleTime: 1000 * 60 * 5, // 5 minutos - estadísticas se actualizan menos frecuentemente
    meta: {
      tags: ['inventory', 'statistics'],
      errorMessage: 'Error al cargar las estadísticas'
    },
    ...options,
  })
}

export const useMembers = (
  options?: Omit<UseQueryOptions<Member[], ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: inventoryKeys.members(),
    queryFn: () => inventoryApi.getMembers(),
    staleTime: 1000 * 60 * 15, // 15 minutos - los miembros no cambian frecuentemente
    meta: {
      tags: ['members'],
      errorMessage: 'Error al cargar los miembros'
    },
    ...options,
  })
}

export const useGenerateCode = (
  category: string,
  options?: Omit<UseQueryOptions<string, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: inventoryKeys.code(category),
    queryFn: () => inventoryApi.generateCode(category),
    enabled: !!category,
    staleTime: 0, // Siempre fresh - cada código debe ser único
    meta: {
      tags: ['inventory', 'codes'],
      errorMessage: 'Error al generar el código'
    },
    ...options,
  })
}
