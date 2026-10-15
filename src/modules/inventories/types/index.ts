import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";

export type InventoryCondition = "new" | "used" | "good" | "repaired" | "damaged" | "out_of_service";

export interface InventoryAttributes {
  name: string;
  description: string | null;
  code: string;
  condition: InventoryCondition;
  location: string;
  quantity: number;
  acquisition_value: string;
  acquisition_date: string | null;
  expiration_date: string | null;
  notes: string | null;
  responsible_id: number | null;
  church_id: number | null;
  created_at: string;
  updated_at: string;
}

export type InventoryResource = ApiResource<InventoryAttributes>;
export type InventoriesCollection = ApiCollection<InventoryAttributes>;

export interface Filters extends BaseFilters {
  condition?: InventoryCondition | "all";
  church_id?: number;
  responsible_id?: number;
}

export interface CreateData {
  name: string;
  description?: string | null;
  code: string;
  condition: InventoryCondition;
  location: string;
  quantity: number;
  acquisition_value: number;
  acquisition_date?: string | null;
  expiration_date?: string | null;
  notes?: string | null;
  responsible_id?: number | null;
  church_id: number;
}

export interface UpdateData extends Partial<CreateData> {
  id?: string | number;
}

export { inventoryKeys } from "./inventory-keys";
