"use client";

import { useState } from "react";
import { useUsers } from "@/modules/users/hooks/useUsersQueries";
import { useInventoryMaintenancesMutations } from "./useInventoryMaintenancesMutations";
import { InventoryMaintenanceResource } from "../types";
import {
  MaintenanceFormValues,
  buildMaintenanceFormData,
} from "../utils/maintenance-form-data";

interface UseMaintenanceFormStateProps {
  churchId: number;
  inventoryId: string | number;
  maintenanceToEdit?: InventoryMaintenanceResource | null;
  onClose: () => void;
}

export function useMaintenanceFormState({
  churchId,
  inventoryId,
  maintenanceToEdit,
  onClose,
}: UseMaintenanceFormStateProps) {
  const { createMaintenance, updateMaintenance } =
    useInventoryMaintenancesMutations(inventoryId);
  const { data: usersResponse } = useUsers({
    church_id: churchId,
    per_page: 100,
    is_active: "1",
  });

  const isEditing = !!maintenanceToEdit;
  const attr = maintenanceToEdit?.attributes;
  const today = new Date().toISOString().split("T")[0];

  const [form, setForm] = useState<MaintenanceFormValues>({
    title: attr?.title || "",
    type: attr?.type || "preventive",
    status: attr?.status || "completed",
    performedByName: attr?.performed_by_name || "",
    performedAt: attr?.performed_at || today,
    notes: attr?.notes || "",
    hasExpense: Boolean(attr?.has_expense),
    expenseAmount: attr?.expense_amount ? String(attr.expense_amount) : "",
    evidenceFile: null,
    syncToFinance: false,
    createTask: false,
    taskAssignedTo: "",
    taskPriority: "medium",
    taskDueDate: attr?.performed_at || today,
  });

  const setField = <K extends keyof MaintenanceFormValues>(
    key: K,
    val: MaintenanceFormValues[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.performedByName.trim() || !form.performedAt)
      return;
    const data = buildMaintenanceFormData(form, isEditing);

    if (isEditing) {
      await updateMaintenance.mutateAsync(
        { maintenanceId: maintenanceToEdit.id, data },
        { onSuccess: onClose },
      );
    } else {
      await createMaintenance.mutateAsync(data, { onSuccess: onClose });
    }
  };

  return {
    isEditing,
    form,
    setField,
    users: usersResponse?.data || [],
    isSubmitting: createMaintenance.isPending || updateMaintenance.isPending,
    handleSubmit,
  };
}
