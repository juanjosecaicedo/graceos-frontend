import { useMutation, useQueryClient } from "@tanstack/react-query";
import { inventoriesApi } from "../api-client/inventories";
import {
  CreateMaintenanceData,
  UpdateMaintenanceData,
  InventoryMaintenanceResource,
  inventoryKeys,
} from "../types";
import { toast } from "@/lib/toast";
import { ApiError } from "@/types/Api";
import { useTranslation } from "@/context/i18n-context";

export const useInventoryMaintenancesMutations = (inventoryId: string | number) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const createMaintenance = useMutation<
    { message: string; maintenance: { data: InventoryMaintenanceResource } },
    ApiError,
    CreateMaintenanceData | FormData
  >({
    mutationFn: (data) => inventoriesApi.createMaintenance(inventoryId, data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.maintenances(inventoryId) });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.detail(inventoryId) });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.tasks(inventoryId) });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
      toast.success(res?.message || t("inventories.messages.maintenance_create_success"), {
        position: "top-right",
      });
    },
    onError: (error) => {
      toast.error(error.message || t("inventories.messages.maintenance_create_error"), {
        position: "top-right",
      });
    },
  });

  const updateMaintenance = useMutation<
    { message: string; maintenance: { data: InventoryMaintenanceResource } },
    ApiError,
    { maintenanceId: string | number; data: UpdateMaintenanceData | FormData }
  >({
    mutationFn: ({ maintenanceId, data }) =>
      inventoriesApi.updateMaintenance(inventoryId, maintenanceId, data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.maintenances(inventoryId) });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.detail(inventoryId) });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
      toast.success(res?.message || t("inventories.messages.maintenance_update_success"), {
        position: "top-right",
      });
    },
    onError: (error) => {
      toast.error(error.message || t("inventories.messages.maintenance_update_error"), {
        position: "top-right",
      });
    },
  });

  const deleteMaintenance = useMutation<
    { message: string },
    ApiError,
    string | number
  >({
    mutationFn: (maintenanceId) =>
      inventoriesApi.deleteMaintenance(inventoryId, maintenanceId),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.maintenances(inventoryId) });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.detail(inventoryId) });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
      toast.success(res?.message || t("inventories.messages.maintenance_delete_success"), {
        position: "top-right",
      });
    },
    onError: (error) => {
      toast.error(error.message || t("inventories.messages.maintenance_delete_error"), {
        position: "top-right",
      });
    },
  });

  return {
    createMaintenance,
    updateMaintenance,
    deleteMaintenance,
  };
};
