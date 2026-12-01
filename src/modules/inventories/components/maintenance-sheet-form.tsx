"use client";

import { Separator } from "@/components/ui/separator";
import { useMaintenanceFormState } from "../hooks/useMaintenanceFormState";
import { InventoryMaintenanceResource } from "../types";
import { MaintenanceFormBasicFields } from "./maintenance-form-basic-fields";
import { MaintenanceFormExpenseFields } from "./maintenance-form-expense-fields";
import { MaintenanceFormNotesField } from "./maintenance-form-notes-field";
import { MaintenanceFormTaskFields } from "./maintenance-form-task-fields";
import { MaintenanceSheetFooter } from "./maintenance-sheet-footer";
import { MaintenanceSheetHeader } from "./maintenance-sheet-header";

interface MaintenanceSheetFormProps {
  churchId: number;
  inventoryId: string | number;
  inventoryName: string;
  onClose: () => void;
  maintenanceToEdit?: InventoryMaintenanceResource | null;
}

export function MaintenanceSheetForm({
  churchId,
  inventoryId,
  inventoryName,
  onClose,
  maintenanceToEdit,
}: MaintenanceSheetFormProps) {
  const state = useMaintenanceFormState({
    churchId,
    inventoryId,
    maintenanceToEdit,
    onClose,
  });

  const isValid =
    Boolean(state.form.title.trim()) &&
    Boolean(state.form.performedByName.trim()) &&
    Boolean(state.form.performedAt);

  return (
    <>
      <MaintenanceSheetHeader
        isEditing={state.isEditing}
        inventoryName={inventoryName}
      />

      <form
        id="inventory-maintenance-form"
        onSubmit={state.handleSubmit}
        className="flex-1 overflow-y-auto px-6 py-4 space-y-5"
      >
        <MaintenanceFormBasicFields
          form={state.form}
          setField={state.setField}
        />

        <Separator />

        <MaintenanceFormExpenseFields
          form={state.form}
          isEditing={state.isEditing}
          setField={state.setField}
        />

        {!state.isEditing && (
          <MaintenanceFormTaskFields
            form={state.form}
            users={state.users}
            setField={state.setField}
          />
        )}

        <MaintenanceFormNotesField
          value={state.form.notes}
          onChange={(val) => state.setField("notes", val)}
        />
      </form>

      <MaintenanceSheetFooter
        isEditing={state.isEditing}
        isSubmitting={state.isSubmitting}
        isValid={isValid}
        onClose={onClose}
      />
    </>
  );
}

