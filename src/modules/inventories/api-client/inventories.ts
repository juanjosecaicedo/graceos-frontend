import { CrudApi } from "@/lib/api/CrudApi";
import {
  InventoryResource,
  InventoriesCollection,
  Filters,
  CreateData,
  UpdateData,
  InventoryMaintenancesCollection,
  InventoryMaintenanceResource,
  MaintenanceFilters,
  CreateMaintenanceData,
  UpdateMaintenanceData,
} from "../types";
import { TasksCollection } from "@/modules/tasks/types";

class Inventories extends CrudApi<
  { data: InventoryResource },
  InventoriesCollection,
  Filters,
  CreateData,
  UpdateData
> {
  constructor() {
    super('/api/', 'inventory');
  }

  async getMaintenances(
    inventoryId: string | number,
    filters?: MaintenanceFilters
  ): Promise<InventoryMaintenancesCollection> {
    const params = filters ? this.createQueryStringFromFilters(filters as Record<string, unknown>) : '';
    const queryString = params ? `?${params}` : '';
    return await this.request<InventoryMaintenancesCollection>(
      `${this.resourcePath}/${inventoryId}/maintenances${queryString}`,
      { method: 'GET' }
    );
  }

  async createMaintenance(
    inventoryId: string | number,
    data: CreateMaintenanceData | FormData
  ): Promise<{ message: string; maintenance: { data: InventoryMaintenanceResource } }> {
    const isFormData = typeof FormData !== 'undefined' && data instanceof FormData;
    return await this.request<{ message: string; maintenance: { data: InventoryMaintenanceResource } }>(
      `${this.resourcePath}/${inventoryId}/maintenances`,
      {
        method: 'POST',
        body: isFormData ? data : JSON.stringify(data),
      }
    );
  }

  async updateMaintenance(
    inventoryId: string | number,
    maintenanceId: string | number,
    data: UpdateMaintenanceData | FormData
  ): Promise<{ message: string; maintenance: { data: InventoryMaintenanceResource } }> {
    const isFormData = typeof FormData !== 'undefined' && data instanceof FormData;
    return await this.request<{ message: string; maintenance: { data: InventoryMaintenanceResource } }>(
      `${this.resourcePath}/${inventoryId}/maintenances/${maintenanceId}`,
      {
        method: 'PUT',
        body: isFormData ? data : JSON.stringify(data),
      }
    );
  }

  async deleteMaintenance(
    inventoryId: string | number,
    maintenanceId: string | number
  ): Promise<{ message: string }> {
    return await this.request<{ message: string }>(
      `${this.resourcePath}/${inventoryId}/maintenances/${maintenanceId}`,
      { method: 'DELETE' }
    );
  }

  async getTasks(inventoryId: string | number): Promise<TasksCollection> {
    return await this.request<TasksCollection>(
      `${this.resourcePath}/${inventoryId}/tasks`,
      { method: 'GET' }
    );
  }
}

export const inventoriesApi = new Inventories();
