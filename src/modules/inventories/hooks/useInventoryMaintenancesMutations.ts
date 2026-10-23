import { useMutation, useQueryClient } from "@tanstack/react-query";
import { inventoriesApi } from "../api-client/inventories";
import {
  CreateMaintenanceData,
  UpdateMaintenanceData,
  InventoryMaintenanceResource,
  inventoryKeys,
} from "../types";
import { toast } from "sonner";
import { ApiError } from "@/types/Api";

export const useInventoryMaintenancesMutations = (inventoryId: string | number) => {
  const queryClient = useQueryClient();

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
      toast.success(res?.message || "Mantenimiento registrado exitosamente");
    },
    onError: (error) => {
      toast.error(error.message || "Error al registrar el mantenimiento");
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
      toast.success(res?.message || "Mantenimiento actualizado exitosamente");
    },
    onError: (error) => {
      toast.error(error.message || "Error al actualizar el mantenimiento");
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
      toast.success(res?.message || "Mantenimiento eliminado exitosamente");
    },
    onError: (error) => {
      toast.error(error.message || "Error al eliminar el mantenimiento");
    },
  });

  return {
    createMaintenance,
    updateMaintenance,
    deleteMaintenance,
  };
};
