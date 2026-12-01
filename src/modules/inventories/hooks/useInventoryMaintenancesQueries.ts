import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { inventoriesApi } from "../api-client/inventories";
import {
  InventoryMaintenancesCollection,
  MaintenanceFilters,
  inventoryKeys,
} from "../types";
import { TasksCollection } from "@/modules/tasks/types";
import { ApiError } from "@/types/Api";
import { useTranslation } from "@/context/i18n-context";

export const useInventoryMaintenances = (
  inventoryId: string | number,
  filters?: MaintenanceFilters,
  options?: Omit<UseQueryOptions<InventoryMaintenancesCollection, ApiError>, "queryKey" | "queryFn">
) => {
  const { t } = useTranslation();

  return useQuery({
    queryKey: inventoryKeys.maintenanceList(inventoryId, filters),
    queryFn: () => inventoriesApi.getMaintenances(inventoryId, filters),
    enabled: !!inventoryId,
    meta: {
      tags: ["inventories", "maintenances"],
      errorMessage: t("inventories.messages.fetch_maintenances_error"),
    },
    ...options,
  });
};

export const useInventoryTasks = (
  inventoryId: string | number,
  options?: Omit<UseQueryOptions<TasksCollection, ApiError>, "queryKey" | "queryFn">
) => {
  const { t } = useTranslation();

  return useQuery({
    queryKey: inventoryKeys.tasks(inventoryId),
    queryFn: () => inventoriesApi.getTasks(inventoryId),
    enabled: !!inventoryId,
    meta: {
      tags: ["inventories", "tasks"],
      errorMessage: t("inventories.messages.fetch_tasks_error"),
    },
    ...options,
  });
};
