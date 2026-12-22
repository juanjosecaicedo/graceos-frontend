import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";

export type InventoryCondition =
  | "new"
  | "used"
  | "good"
  | "repaired"
  | "damaged"
  | "out_of_service";

export type MaintenanceStatusType =
  | "good"
  | "due_soon"
  | "overdue"
  | "pending"
  | "none";

export interface InventoryResponsibleMember {
  id: string;
  type?: string;
  attributes: {
    first_name: string;
    last_name: string;
    full_name: string;
    document_number?: string | null;
    email?: string | null;
    phone?: string | null;
    color?: string;
    avatar_url?: string | null;
  };
}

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
  responsible: number[];
  responsibles?: InventoryResponsibleMember[];
  church_id: number | null;
  requires_maintenance?: boolean;
  maintenance_frequency_days?: number | null;
  last_maintenance_at?: string | null;
  next_maintenance_at?: string | null;
  maintenance_status?: MaintenanceStatusType;
  total_maintenance_expenses?: number;
  maintenances_count?: number;
  tasks_count?: number;
  church?: { data: { id: string; attributes: { name: string } } };
  created_at: string;
  updated_at: string;
}

export type InventoryResource = ApiResource<InventoryAttributes>;
export type InventoriesCollection = ApiCollection<InventoryAttributes>;

export interface Filters extends BaseFilters {
  condition?: InventoryCondition | "all";
  church_id?: number;
  responsible?: number | number[];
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
  responsible?: number[] | null;
  church_id: number;
  requires_maintenance?: boolean;
  maintenance_frequency_days?: number | null;
  last_maintenance_at?: string | null;
  next_maintenance_at?: string | null;
}

export interface UpdateData extends Partial<CreateData> {
  id?: string | number;
}

