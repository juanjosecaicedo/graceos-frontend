"use client";

import React, { useEffect, useState } from "react";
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
  AlertCircle,
  CheckCircle2,
  DollarSign,
  FileText,
  ListTodo,
  Loader2,
  Paperclip,
  Upload,
  User,
  Wrench,
  X,
} from "lucide-react";
import UserAvatar from "@/components/user-avatar";

interface InventoryMaintenanceFormSheetProps {
  churchId: number;
  inventoryId: string | number;
  inventoryName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  maintenanceToEdit?: InventoryMaintenanceResource | null;
}

export function InventoryMaintenanceFormSheet({
  churchId,
  inventoryId,
  inventoryName,
  open,
  onOpenChange,
  maintenanceToEdit,
}: InventoryMaintenanceFormSheetProps) {
  const { createMaintenance, updateMaintenance } = useInventoryMaintenancesMutations(inventoryId);
  const { data: usersResponse, isLoading: isLoadingUsers } = useUsers({
    church_id: churchId,
    per_page: 100,
    is_active: "1",
  });

  const users = usersResponse?.data || [];
  const isEditing = !!maintenanceToEdit;

  // Form states
  const [title, setTitle] = useState("");
  const [type, setType] = useState<InventoryMaintenanceType>("preventive");
  const [status, setStatus] = useState<InventoryMaintenanceStatus>("completed");
  const [performedByName, setPerformedByName] = useState("");
  const [performedAt, setPerformedAt] = useState(new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");

  // Monetary expense
  const [hasExpense, setHasExpense] = useState(false);
  const [expenseAmount, setExpenseAmount] = useState<string>("");
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [syncToFinance, setSyncToFinance] = useState(false);

  // Task generation
  const [createTask, setCreateTask] = useState(false);
  const [taskAssignedTo, setTaskAssignedTo] = useState<string>("");
  const [taskPriority, setTaskPriority] = useState<"low" | "medium" | "high" | "urgent">("medium");
  const [taskDueDate, setTaskDueDate] = useState(performedAt);

  // Initialize or reset form
  useEffect(() => {
    if (maintenanceToEdit) {
      const attr = maintenanceToEdit.attributes;
      setTitle(attr.title || "");
      setType(attr.type || "preventive");
      setStatus(attr.status || "completed");
      setPerformedByName(attr.performed_by_name || "");
      setPerformedAt(attr.performed_at || new Date().toISOString().split("T")[0]);
      setNotes(attr.notes || "");
      setHasExpense(Boolean(attr.has_expense));
      setExpenseAmount(attr.expense_amount ? String(attr.expense_amount) : "");
      setEvidenceFile(null);
      setSyncToFinance(false);
      setCreateTask(false);
    } else {
      setTitle("");
      setType("preventive");
      setStatus("completed");
      setPerformedByName("");
      const today = new Date().toISOString().split("T")[0];
      setPerformedAt(today);
      setNotes("");
      setHasExpense(false);
      setExpenseAmount("");
      setEvidenceFile(null);
      setSyncToFinance(false);
      setCreateTask(false);
      setTaskAssignedTo("");
      setTaskPriority("medium");
      setTaskDueDate(today);
    }
  }, [maintenanceToEdit, open]);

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
          onSuccess: () => onOpenChange(false),
        }
      );
    } else {
      await createMaintenance.mutateAsync(formData, {
        onSuccess: () => onOpenChange(false),
      });
    }
  };

  const isSubmitting = createMaintenance.isPending || updateMaintenance.isPending;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-xl w-full flex flex-col p-0">
        <SheetHeader className="px-6 py-5 border-b">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <Wrench className="size-4" />
            </div>
            <div>
              <SheetTitle className="text-base font-semibold">
                {isEditing ? "Editar Mantenimiento" : "Registrar Mantenimiento"}
              </SheetTitle>
              <SheetDescription className="text-xs text-muted-foreground">
                Artículo: <span className="font-medium text-foreground">{inventoryName}</span>
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          {/* Título & Tipo */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="maint-title" className="text-xs font-medium">
                Título o Trabajo Realizado <span className="text-destructive">*</span>
              </Label>
              <Input
                id="maint-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Cambio de filtros, revisión de motor, calibración..."
                required
                className="h-9 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Tipo de Mantenimiento</Label>
                <Select value={type} onValueChange={(v) => setType(v as InventoryMaintenanceType)}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="preventive">Preventivo (Periódico)</SelectItem>
                    <SelectItem value="corrective">Correctivo (Reparación)</SelectItem>
                    <SelectItem value="inspection">Inspección / Revisión</SelectItem>
                    <SelectItem value="emergency">Emergencia</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Estado</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as InventoryMaintenanceStatus)}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="completed">Completado</SelectItem>
                    <SelectItem value="in_progress">En Progreso</SelectItem>
                    <SelectItem value="scheduled">Programado</SelectItem>
                    <SelectItem value="cancelled">Cancelado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="performed_by" className="text-xs font-medium">
                  Realizado por (Técnico / Proveedor) <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="performed_by"
                  value={performedByName}
                  onChange={(e) => setPerformedByName(e.target.value)}
                  placeholder="Nombre de empresa o persona"
                  required
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="performed_at" className="text-xs font-medium">
                  Fecha <span className="text-destructive">*</span>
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

          {/* Gasto Monetario y Evidencias */}
          <div className="space-y-3.5 rounded-lg border p-3.5 bg-muted/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DollarSign className="size-4 text-emerald-600" />
                <div>
                  <p className="text-xs font-semibold">¿Generó Gasto Monetario?</p>
                  <p className="text-[11px] text-muted-foreground">
                    Registra el costo de repuestos, mano de obra y adjunta el comprobante.
                  </p>
                </div>
              </div>
              <Switch checked={hasExpense} onCheckedChange={setHasExpense} />
            </div>

            {hasExpense && (
              <div className="pt-2 space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="expense_amount" className="text-xs font-medium">
                    Valor del Gasto ($) <span className="text-destructive">*</span>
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
                  <Label className="text-xs font-medium">
                    Evidencia del Gasto (Factura / Recibo / Foto)
                  </Label>
                  <div className="border border-dashed rounded-lg p-3 text-center bg-background">
                    {evidenceFile ? (
                      <div className="flex items-center justify-between bg-muted/50 p-2 rounded text-xs">
                        <div className="flex items-center gap-2 truncate">
                          <Paperclip className="size-3.5 text-primary shrink-0" />
                          <span className="truncate font-medium">{evidenceFile.name}</span>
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
                        >
                          <X className="size-3.5" />
                        </Button>
                      </div>
                    ) : (
                      <label className="cursor-pointer block">
                        <Upload className="size-5 mx-auto text-muted-foreground/60 mb-1" />
                        <span className="text-xs font-medium text-primary hover:underline">
                          Seleccionar comprobante
                        </span>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          PDF, JPG, PNG o WEBP (máx. 10MB)
                        </p>
                        <input
                          type="file"
                          accept=".pdf,image/*"
                          className="hidden"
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
                  <div className="flex items-center justify-between pt-1 border-t">
                    <div className="space-y-0.5">
                      <p className="text-xs font-medium">Sincronizar con Finanzas</p>
                      <p className="text-[10px] text-muted-foreground">
                        Registrar automáticamente como egreso en la contabilidad de la iglesia.
                      </p>
                    </div>
                    <Switch checked={syncToFinance} onCheckedChange={setSyncToFinance} />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Generación de Tarea en Tasks Module */}
          {!isEditing && (
            <div className="space-y-3.5 rounded-lg border p-3.5 bg-muted/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ListTodo className="size-4 text-blue-600" />
                  <div>
                    <p className="text-xs font-semibold">¿Generar Tarea de Seguimiento?</p>
                    <p className="text-[11px] text-muted-foreground">
                      Crea una tarea en el módulo de tareas y notifica al encargado de la iglesia.
                    </p>
                  </div>
                </div>
                <Switch checked={createTask} onCheckedChange={setCreateTask} />
              </div>

              {createTask && (
                <div className="pt-2 space-y-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">Encargado de la Tarea</Label>
                    <Select value={taskAssignedTo} onValueChange={setTaskAssignedTo}>
                      <SelectTrigger className="h-9 text-xs">
                        <SelectValue placeholder="Seleccionar usuario responsable..." />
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
                      <Label className="text-xs font-medium">Prioridad</Label>
                      <Select
                        value={taskPriority}
                        onValueChange={(v) => setTaskPriority(v as "low" | "medium" | "high" | "urgent")}
                      >
                        <SelectTrigger className="h-9 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Baja</SelectItem>
                          <SelectItem value="medium">Media</SelectItem>
                          <SelectItem value="high">Alta</SelectItem>
                          <SelectItem value="urgent">Urgente</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium">Fecha Límite</Label>
                      <Input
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

          {/* Notas Adicionales */}
          <div className="space-y-1.5">
            <Label htmlFor="maint-notes" className="text-xs font-medium">
              Observaciones o Detalles Técnicos
            </Label>
            <Textarea
              id="maint-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Detalles sobre piezas reemplazadas, garantía del proveedor, recomendaciones para el siguiente servicio..."
              className="text-xs resize-none"
            />
          </div>
        </form>

        <SheetFooter className="px-6 py-4 border-t bg-background flex flex-row justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
            className="text-xs"
          >
            Cancelar
          </Button>

          <Button
            type="submit"
            variant="default"
            size="sm"
            onClick={handleSubmit}
            disabled={isSubmitting || !title.trim() || !performedByName.trim()}
            className="text-xs gap-1.5"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                Guardando...
              </>
            ) : isEditing ? (
              "Actualizar Mantenimiento"
            ) : (
              "Registrar Mantenimiento"
            )}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
