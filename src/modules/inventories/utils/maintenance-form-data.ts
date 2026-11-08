import {
  InventoryMaintenanceStatus,
  InventoryMaintenanceType,
} from "../types";

export interface MaintenanceFormValues {
  title: string;
  type: InventoryMaintenanceType;
  status: InventoryMaintenanceStatus;
  performedByName: string;
  performedAt: string;
  notes: string;
  hasExpense: boolean;
  expenseAmount: string;
  evidenceFile: File | null;
  syncToFinance: boolean;
  createTask: boolean;
  taskAssignedTo: string;
  taskPriority: "low" | "medium" | "high" | "urgent";
  taskDueDate: string;
}

export function buildMaintenanceFormData(
  v: MaintenanceFormValues,
  isEditing: boolean,
): FormData {
  const formData = new FormData();
  formData.append("title", v.title.trim());
  formData.append("type", v.type);
  formData.append("status", v.status);
  formData.append("performed_by_name", v.performedByName.trim());
  formData.append("performed_at", v.performedAt);
  if (v.notes.trim()) formData.append("notes", v.notes.trim());
  formData.append("has_expense", v.hasExpense ? "1" : "0");
  if (v.hasExpense && v.expenseAmount) {
    formData.append("expense_amount", v.expenseAmount);
  }
  if (v.evidenceFile) formData.append("evidence", v.evidenceFile);

  if (!isEditing && v.createTask) {
    formData.append("create_task", "1");
    if (v.taskAssignedTo) {
      formData.append("task_assigned_to", v.taskAssignedTo);
    }
    formData.append("task_priority", v.taskPriority);
    if (v.taskDueDate) formData.append("task_due_date", v.taskDueDate);
  }
  if (!isEditing && v.syncToFinance && v.hasExpense) {
    formData.append("sync_to_finance", "1");
  }
  return formData;
}
