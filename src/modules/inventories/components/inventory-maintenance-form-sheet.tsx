"use client";

import React, { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useInventoryMaintenancesMutations } from "../hooks/useInventoryMaintenancesMutations";
import { useUsers } from "@/modules/users/hooks/useUsersQueries";
import {
  InventoryMaintenanceResource,
  InventoryMaintenanceStatus,
  InventoryMaintenanceType,
} from "../types";
import {
  DollarSign,
  ListTodo,
  Loader2,
  Paperclip,
  Upload,
  Wrench,
  X,
} from "lucide-react";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";

interface InventoryMaintenanceFormSheetProps {
  churchId: number;
  inventoryId: string | number;
  inventoryName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  maintenanceToEdit?: InventoryMaintenanceResource | null;
}

interface MaintenanceSheetFormProps {
  churchId: number;
  inventoryId: string | number;
  inventoryName: string;
  onClose: () => void;
  maintenanceToEdit?: InventoryMaintenanceResource | null;
}

function MaintenanceSheetForm({
  churchId,
  inventoryId,
  inventoryName,
  onClose,
  maintenanceToEdit,
}: MaintenanceSheetFormProps) {
  const { t } = useTranslation();
  const { createMaintenance, updateMaintenance } =
    useInventoryMaintenancesMutations(inventoryId);
  const { data: usersResponse } = useUsers({
    church_id: churchId,
    per_page: 100,
    is_active: "1",
  });

  const users = usersResponse?.data || [];
  const isEditing = !!maintenanceToEdit;
  const attr = maintenanceToEdit?.attributes;
  const today = new Date().toISOString().split("T")[0];

  // Form states initialized from maintenanceToEdit
  const [title, setTitle] = useState(attr?.title || "");
  const [type, setType] = useState<InventoryMaintenanceType>(
    attr?.type || "preventive",
  );
  const [status, setStatus] = useState<InventoryMaintenanceStatus>(
    attr?.status || "completed",
  );
  const [performedByName, setPerformedByName] = useState(
    attr?.performed_by_name || "",
  );
  const [performedAt, setPerformedAt] = useState(attr?.performed_at || today);
  const [notes, setNotes] = useState(attr?.notes || "");

  // Monetary expense
  const [hasExpense, setHasExpense] = useState(Boolean(attr?.has_expense));
  const [expenseAmount, setExpenseAmount] = useState<string>(
    attr?.expense_amount ? String(attr.expense_amount) : "",
  );
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [syncToFinance, setSyncToFinance] = useState(false);

  // Task generation
  const [createTask, setCreateTask] = useState(false);
  const [taskAssignedTo, setTaskAssignedTo] = useState<string>("");
  const [taskPriority, setTaskPriority] = useState<
    "low" | "medium" | "high" | "urgent"
  >("medium");
  const [taskDueDate, setTaskDueDate] = useState(attr?.performed_at || today);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !performedByName.trim() || !performedAt) {
      return;
    }

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("type", type);
    formData.append("status", status);
    formData.append("performed_by_name", performedByName.trim());
    formData.append("performed_at", performedAt);

    if (notes.trim()) {
      formData.append("notes", notes.trim());
    }

    formData.append("has_expense", hasExpense ? "1" : "0");
    if (hasExpense && expenseAmount) {
      formData.append("expense_amount", expenseAmount);
    }

    if (evidenceFile) {
      formData.append("evidence", evidenceFile);
    }

    if (!isEditing && createTask) {
      formData.append("create_task", "1");
      if (taskAssignedTo) {
        formData.append("task_assigned_to", taskAssignedTo);
      }
      formData.append("task_priority", taskPriority);
      if (taskDueDate) {
        formData.append("task_due_date", taskDueDate);
      }
    }

    if (!isEditing && syncToFinance && hasExpense) {
      formData.append("sync_to_finance", "1");
    }

    if (isEditing) {
      await updateMaintenance.mutateAsync(
        { maintenanceId: maintenanceToEdit.id, data: formData },
        {
          onSuccess: () => onClose(),
        },
      );
    } else {
      await createMaintenance.mutateAsync(formData, {
        onSuccess: () => onClose(),
      });
    }
  };

  const isSubmitting =
    createMaintenance.isPending || updateMaintenance.isPending;

  return (
    <>
      <SheetHeader className="px-6 py-5 border-b">
        <div className="flex items-center gap-2">
          <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
            <Wrench className="size-4" aria-hidden="true" />
          </div>
          <div>
            <SheetTitle className="text-base font-semibold">
              {isEditing
                ? t("inventories.maintenance_sheet.edit_title")
                : t("inventories.maintenance_sheet.create_title")}
            </SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              {t("inventories.maintenance_sheet.asset_label")}:{" "}
              <span className="font-medium text-foreground">
                {inventoryName}
              </span>
            </SheetDescription>
          </div>
        </div>
      </SheetHeader>

      <form
        id="inventory-maintenance-form"
        onSubmit={handleSubmit}
        className="flex-1 overflow-y-auto px-6 py-4 space-y-5"
      >
        {/* Title & Type */}
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="maint-title" className="text-xs font-medium">
              {t("inventories.maintenance_sheet.fields.title")}{" "}
              <span className="text-destructive" aria-hidden="true">
                *
              </span>
            </Label>
            <Input
              id="maint-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t(
                "inventories.maintenance_sheet.fields.title_placeholder",
              )}
              required
              className="h-9 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="maint-type" className="text-xs font-medium">
                {t("inventories.maintenance_sheet.fields.type")}
              </Label>
              <Select
                value={type}
                onValueChange={(v) => setType(v as InventoryMaintenanceType)}
              >
                <SelectTrigger id="maint-type" className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="preventive">
                    {t("inventories.maintenances.types_full.preventive")}
                  </SelectItem>
                  <SelectItem value="corrective">
                    {t("inventories.maintenances.types_full.corrective")}
                  </SelectItem>
                  <SelectItem value="inspection">
                    {t("inventories.maintenances.types_full.inspection")}
                  </SelectItem>
                  <SelectItem value="emergency">
                    {t("inventories.maintenances.types_full.emergency")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="maint-status" className="text-xs font-medium">
                {t("inventories.maintenance_sheet.fields.status")}
              </Label>
              <Select
                value={status}
                onValueChange={(v) =>
                  setStatus(v as InventoryMaintenanceStatus)
                }
              >
                <SelectTrigger id="maint-status" className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="completed">
                    {t("inventories.maintenances.statuses.completed")}
                  </SelectItem>
                  <SelectItem value="in_progress">
                    {t("inventories.maintenances.statuses.in_progress")}
                  </SelectItem>
                  <SelectItem value="scheduled">
                    {t("inventories.maintenances.statuses.scheduled")}
                  </SelectItem>
                  <SelectItem value="cancelled">
                    {t("inventories.maintenances.statuses.cancelled")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="performed_by" className="text-xs font-medium">
                {t("inventories.maintenance_sheet.fields.performed_by")}{" "}
                <span className="text-destructive" aria-hidden="true">
                  *
                </span>
              </Label>
              <Input
                id="performed_by"
                value={performedByName}
                onChange={(e) => setPerformedByName(e.target.value)}
                placeholder={t(
                  "inventories.maintenance_sheet.fields.performed_by_placeholder",
                )}
                required
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="performed_at" className="text-xs font-medium">
                {t("inventories.maintenance_sheet.fields.performed_at")}{" "}
                <span className="text-destructive" aria-hidden="true">
                  *
                </span>
              </Label>
              <Input
                id="performed_at"
                type="date"
                value={performedAt}
                onChange={(e) => {
                  setPerformedAt(e.target.value);
                  if (!createTask) setTaskDueDate(e.target.value);
                }}
                required
                className="h-9 text-xs"
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* Monetary Expense & Evidence */}
        <div className="space-y-3.5 rounded-lg border p-3.5 bg-muted/20">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <DollarSign
                className="size-4 text-emerald-600 shrink-0"
                aria-hidden="true"
              />
              <div>
                <Label
                  htmlFor="maint-has-expense"
                  className="text-xs font-semibold cursor-pointer"
                >
                  {t("inventories.maintenance_sheet.expense.title")}
                </Label>
                <p
                  id="maint-has-expense-desc"
                  className="text-[11px] text-muted-foreground"
                >
                  {t("inventories.maintenance_sheet.expense.description")}
                </p>
              </div>
            </div>
            <Switch
              id="maint-has-expense"
              aria-describedby="maint-has-expense-desc"
              checked={hasExpense}
              onCheckedChange={setHasExpense}
            />
          </div>

          {hasExpense && (
            <div className="pt-2 space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="expense_amount" className="text-xs font-medium">
                  {t("inventories.maintenance_sheet.expense.amount")}{" "}
                  <span className="text-destructive" aria-hidden="true">
                    *
                  </span>
                </Label>
                <Input
                  id="expense_amount"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                  required={hasExpense}
                  className="h-9 text-xs"
                />
              </div>

              {/* File Upload for Evidence */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="maint-evidence-file"
                  className="text-xs font-medium"
                >
                  {t("inventories.maintenance_sheet.expense.evidence_label")}
                </Label>
                <div className="border border-dashed rounded-lg p-3 text-center bg-background">
                  {evidenceFile ? (
                    <div className="flex items-center justify-between bg-muted/50 p-2 rounded text-xs">
                      <div className="flex items-center gap-2 truncate">
                        <Paperclip
                          className="size-3.5 text-primary shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate font-medium">
                          {evidenceFile.name}
                        </span>
                        <span className="text-[10px] text-muted-foreground shrink-0">
                          ({(evidenceFile.size / 1024).toFixed(0)} KB)
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-6 text-muted-foreground hover:text-destructive"
                        onClick={() => setEvidenceFile(null)}
                        aria-label={t(
                          "inventories.maintenance_sheet.expense.remove_file",
                        )}
                      >
                        <X className="size-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  ) : (
                    <label
                      htmlFor="maint-evidence-file"
                      className="cursor-pointer block rounded-md focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2"
                    >
                      <Upload
                        className="size-5 mx-auto text-muted-foreground/60 mb-1"
                        aria-hidden="true"
                      />
                      <span className="text-xs font-medium text-primary hover:underline">
                        {t("inventories.maintenance_sheet.expense.select_file")}
                      </span>
                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        {t("inventories.maintenance_sheet.expense.file_hint")}
                      </p>
                      <input
                        id="maint-evidence-file"
                        type="file"
                        accept=".pdf,image/*"
                        className="sr-only"
                        onChange={(e) => {
                          if (e.target.files?.[0]) {
                            setEvidenceFile(e.target.files[0]);
                          }
                        }}
                      />
                    </label>
                  )}
                </div>
              </div>

              {!isEditing && (
                <div className="flex items-center justify-between gap-3 pt-1 border-t">
                  <div className="space-y-0.5">
                    <Label
                      htmlFor="maint-sync-finance"
                      className="text-xs font-medium cursor-pointer"
                    >
                      {t("inventories.maintenance_sheet.expense.sync_finance")}
                    </Label>
                    <p
                      id="maint-sync-finance-desc"
                      className="text-[10px] text-muted-foreground"
                    >
                      {t(
                        "inventories.maintenance_sheet.expense.sync_finance_description",
                      )}
                    </p>
                  </div>
                  <Switch
                    id="maint-sync-finance"
                    aria-describedby="maint-sync-finance-desc"
                    checked={syncToFinance}
                    onCheckedChange={setSyncToFinance}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Task Generation in Tasks Module */}
        {!isEditing && (
          <div className="space-y-3.5 rounded-lg border p-3.5 bg-muted/20">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ListTodo
                  className="size-4 text-blue-600 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <Label
                    htmlFor="maint-create-task"
                    className="text-xs font-semibold cursor-pointer"
                  >
                    {t("inventories.maintenance_sheet.task.title")}
                  </Label>
                  <p
                    id="maint-create-task-desc"
                    className="text-[11px] text-muted-foreground"
                  >
                    {t("inventories.maintenance_sheet.task.description")}
                  </p>
                </div>
              </div>
              <Switch
                id="maint-create-task"
                aria-describedby="maint-create-task-desc"
                checked={createTask}
                onCheckedChange={setCreateTask}
              />
            </div>

            {createTask && (
              <div className="pt-2 space-y-3">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="maint-task-assignee"
                    className="text-xs font-medium"
                  >
                    {t("inventories.maintenance_sheet.task.assignee")}
                  </Label>
                  <Select
                    value={taskAssignedTo}
                    onValueChange={setTaskAssignedTo}
                  >
                    <SelectTrigger
                      id="maint-task-assignee"
                      className="h-9 text-xs"
                    >
                      <SelectValue
                        placeholder={t(
                          "inventories.maintenance_sheet.task.assignee_placeholder",
                        )}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {users.map((u) => (
                        <SelectItem key={u.id} value={String(u.id)}>
                          <div className="flex items-center gap-2">
                            <UserAvatar
                              avatar={u.attributes.avatar ?? undefined}
                              name={u.attributes.name}
                              className="size-4"
                            />
                            <span>{u.attributes.name}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="maint-task-priority"
                      className="text-xs font-medium"
                    >
                      {t("inventories.maintenance_sheet.task.priority")}
                    </Label>
                    <Select
                      value={taskPriority}
                      onValueChange={(v) =>
                        setTaskPriority(
                          v as "low" | "medium" | "high" | "urgent",
                        )
                      }
                    >
                      <SelectTrigger
                        id="maint-task-priority"
                        className="h-9 text-xs"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">
                          {t("inventories.tasks.priorities.low")}
                        </SelectItem>
                        <SelectItem value="medium">
                          {t("inventories.tasks.priorities.medium")}
                        </SelectItem>
                        <SelectItem value="high">
                          {t("inventories.tasks.priorities.high")}
                        </SelectItem>
                        <SelectItem value="urgent">
                          {t("inventories.tasks.priorities.urgent")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="maint-task-due-date"
                      className="text-xs font-medium"
                    >
                      {t("inventories.maintenance_sheet.task.due_date")}
                    </Label>
                    <Input
                      id="maint-task-due-date"
                      type="date"
                      value={taskDueDate}
                      onChange={(e) => setTaskDueDate(e.target.value)}
                      className="h-9 text-xs"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Additional Notes */}
        <div className="space-y-1.5">
          <Label htmlFor="maint-notes" className="text-xs font-medium">
            {t("inventories.maintenance_sheet.fields.notes")}
          </Label>
          <Textarea
            id="maint-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t(
              "inventories.maintenance_sheet.fields.notes_placeholder",
            )}
            className="text-xs resize-none"
          />
        </div>
      </form>

      <SheetFooter className="px-6 py-4 border-t bg-background flex flex-row justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClose}
          disabled={isSubmitting}
          className="text-xs"
        >
          {t("inventories.actions.cancel")}
        </Button>

        <Button
          type="submit"
          form="inventory-maintenance-form"
          variant="default"
          size="sm"
          disabled={isSubmitting || !title.trim() || !performedByName.trim()}
          className="text-xs gap-1.5"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              {t("inventories.actions.saving")}
            </>
          ) : isEditing ? (
            t("inventories.maintenance_sheet.actions.update")
          ) : (
            t("inventories.maintenance_sheet.actions.create")
          )}
        </Button>
      </SheetFooter>
    </>
  );
}

export function InventoryMaintenanceFormSheet({
  churchId,
  inventoryId,
  inventoryName,
  open,
  onOpenChange,
  maintenanceToEdit,
}: InventoryMaintenanceFormSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-xl w-full flex flex-col p-0">
        {open && (
          <MaintenanceSheetForm
            key={maintenanceToEdit ? `edit-${maintenanceToEdit.id}` : "create"}
            churchId={churchId}
            inventoryId={inventoryId}
            inventoryName={inventoryName}
            onClose={() => onOpenChange(false)}
            maintenanceToEdit={maintenanceToEdit}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}
