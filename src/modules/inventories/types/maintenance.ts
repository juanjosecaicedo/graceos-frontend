import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";

export type InventoryMaintenanceType =
  | "preventive"
  | "corrective"
  | "inspection"
  | "emergency";

export type InventoryMaintenanceStatus =
  | "scheduled"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface InventoryMaintenanceAttributes {
  inventory_id: number;
  church_id: number;
  title: string;
  type: InventoryMaintenanceType;
  type_label?: string;
  status: InventoryMaintenanceStatus;
  status_label?: string;
  performed_by_name: string;
  performed_by_id: number | null;
  performed_at: string;
  has_expense: boolean;
  expense_amount: string | number | null;
  evidence_file_path: string | null;
  evidence_file_name: string | null;
  evidence_url: string | null;
  notes: string | null;
  task_id: number | null;
  expense_id: number | null;
  created_by: number | null;
  performed_by?: {
    data: { id: string; attributes: { full_name: string } };
  } | null;
  task?: {
    data: { id: string; attributes: { title: string; status: string } };
  } | null;
  creator?: { data: { id: string; attributes: { name: string } } } | null;
  created_at: string;
  updated_at: string;
}

export type InventoryMaintenanceResource =
  ApiResource<InventoryMaintenanceAttributes>;
export type InventoryMaintenancesCollection =
  ApiCollection<InventoryMaintenanceAttributes>;

export interface MaintenanceFilters extends BaseFilters {
  type?: InventoryMaintenanceType | "all";
  status?: InventoryMaintenanceStatus | "all";
  search?: string;
}

export interface CreateMaintenanceData {
  title: string;
  type: InventoryMaintenanceType;
  status: InventoryMaintenanceStatus;
  performed_by_name: string;
  performed_by_id?: number | null;
  performed_at: string;
  has_expense?: boolean;
  expense_amount?: number | string | null;
  evidence?: File | null;
  notes?: string | null;
  create_task?: boolean;
  task_assigned_to?: number | null;
  task_priority?: "low" | "medium" | "high" | "urgent";
  task_due_date?: string | null;
  sync_to_finance?: boolean;
  expense_category_id?: number | null;
}

export interface UpdateMaintenanceData
  extends Partial<CreateMaintenanceData> {
  id?: string | number;
}

