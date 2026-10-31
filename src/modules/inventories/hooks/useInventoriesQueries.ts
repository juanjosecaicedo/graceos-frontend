import { inventoriesApi } from "@/modules/inventories/api-client/inventories";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { InventoriesCollection, InventoryResource, Filters } from "../types";
import { inventoryKeys } from "../types/inventory-keys";
import { ApiError } from "@/types/Api";
import { useTranslation } from "@/context/i18n-context";

export const useInventories = (
  filters: Filters,
  options?: Omit<UseQueryOptions<InventoriesCollection, ApiError>, 'queryKey' | 'queryFn'>
) => {
  const { t } = useTranslation();

  return useQuery({
    queryKey: inventoryKeys.list(filters),
    queryFn: () => inventoriesApi.index(filters),
    meta: {
      tags: ['inventories', 'lists'],
      errorMessage: t("inventories.messages.fetch_list_error")
    },
    ...options
  });
};

export const useInventory = (
  id: string | number,
  options?: Omit<UseQueryOptions<{ data: InventoryResource }, ApiError>, 'queryKey' | 'queryFn'>
) => {
  const { t } = useTranslation();

  return useQuery({
    queryKey: inventoryKeys.detail(id),
    queryFn: () => inventoriesApi.get(id),
    enabled: !!id,
    meta: {
      tags: ['inventories', 'detail'],
      errorMessage: t("inventories.messages.fetch_detail_error")
    },
    ...options
  });
};
