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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { TaskResource, TaskStatus, TaskPriority, TaskHealth } from "../types";
import { useTaskTags } from "../hooks/useTasks";
import { useTasksMutations } from "../hooks/useTasksMutations";
import { useUsers } from "@/modules/users/hooks/useUsersQueries";
import { TaskTagDialog } from "./task-tag-dialog";
import UserAvatar from "@/components/user-avatar";
import {
  CalendarIcon,
  Flag,
  Minus,
  Plus,
  TagIcon,
  UserCheck,
  LinkIcon,
  Trash2,
  Loader2,
} from "lucide-react";
import { cn } from "cn";
import { useTranslation } from "@/context/i18n-context";

interface TaskFormSheetProps {
  churchId: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  taskToEdit?: TaskResource | null;
  defaultStatus?: TaskStatus;
}

export function TaskFormSheet({
  churchId,
  open,
  onOpenChange,
  taskToEdit,
  defaultStatus = "backlog",
}: TaskFormSheetProps) {
  const { t } = useTranslation();
  const { createTask, updateTask, deleteTask } = useTasksMutations();
  const { data: tagsResponse } = useTaskTags({ church_id: churchId });
  const { data: usersResponse } = useUsers({ per_page: 100, is_active: "1" });

  const tags = tagsResponse?.data || [];
  const users = usersResponse?.data || [];

  const isEditing = !!taskToEdit;

  // Form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [taskTagId, setTaskTagId] = useState<string>("none");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [health, setHealth] = useState<TaskHealth>("not_started");
  const [assignedTo, setAssignedTo] = useState<string>("none");
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);
  const [completion, setCompletion] = useState<number>(0);
  const [linkedTo, setLinkedTo] = useState<string>("none");
  const [isTagDialogOpen, setIsTagDialogOpen] = useState(false);

  // Initialize or reset form when taskToEdit or open changes
  useEffect(() => {
    if (open) {
      if (taskToEdit) {
        const a = taskToEdit.attributes;
        setTitle(a.title || "");
        setDescription(a.description || "");
        setStatus(a.status || "backlog");
        setTaskTagId(a.task_tag_id ? String(a.task_tag_id) : "none");
        setPriority((a.priority as TaskPriority) || "medium");
        setHealth((a.health as TaskHealth) || "not_started");
        setAssignedTo(a.assigned_to ? String(a.assigned_to) : "none");
        setDueDate(a.due_date ? new Date(a.due_date + "T00:00:00") : undefined);
        setCompletion(a.completion_percentage || 0);
        setLinkedTo(
          a.linked_to_type ? `${a.linked_to_type}:${a.linked_to_id}` : "none",
        );
      } else {
        setTitle("");
        setDescription("");
        setStatus(defaultStatus);
        setTaskTagId("none");
        setPriority("medium");
        setHealth("not_started");
        setAssignedTo("none");
        setDueDate(undefined);
        setCompletion(0);
        setLinkedTo("none");
      }
    }
  }, [open, taskToEdit, defaultStatus]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const formattedDate = dueDate ? dueDate.toISOString().split("T")[0] : null;

    if (isEditing && taskToEdit) {
      await updateTask.mutateAsync({
        id: taskToEdit.id,
        data: {
          title: title.trim(),
          description: description.trim() || null,
          status,
          task_tag_id: taskTagId === "none" ? null : Number(taskTagId),
          priority,
          health,
          assigned_to: assignedTo === "none" ? null : Number(assignedTo),
          due_date: formattedDate,
          completion_percentage: completion,
        },
      });
    } else {
      await createTask.mutateAsync({
        church_id: churchId,
        title: title.trim(),
        description: description.trim() || null,
        status,
        task_tag_id: taskTagId === "none" ? null : Number(taskTagId),
        priority,
        health,
        assigned_to: assignedTo === "none" ? null : Number(assignedTo),
        due_date: formattedDate,
        completion_percentage: completion,
      });
    }

    onOpenChange(false);
  };

  const handleDelete = async () => {
    if (!taskToEdit) return;
    if (
      confirm(
        t("tasks.feedback.delete_confirm") ||
          "¿Estás seguro de eliminar esta tarea?",
      )
    ) {
      await deleteTask.mutateAsync(taskToEdit.id);
      onOpenChange(false);
    }
  };

  const isSaving = createTask.isPending || updateTask.isPending;

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto p-0 flex flex-col">
          <form onSubmit={handleSubmit} className="flex flex-col flex-1">
            <SheetHeader className="p-6 border-b border-border/60 pb-4">
              <SheetTitle className="text-xl font-semibold">
                {isEditing
                  ? t("tasks.form.edit_title") || "Editar tarea"
                  : t("tasks.form.create_title") || "Nueva tarea"}
              </SheetTitle>
              <SheetDescription className="text-xs text-muted-foreground">
                {isEditing
                  ? t("tasks.form.edit_subtitle") ||
                    "Modifica los detalles y asignación de esta tarea."
                  : t("tasks.form.create_subtitle") ||
                    "Crea y asigna una tarea para tu equipo de trabajo."}
              </SheetDescription>
            </SheetHeader>

            <div className="flex-1 p-6 space-y-5">
              {/* Title with 0/80 counter */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="task-title" className="text-xs font-medium">
                    {t("tasks.form.title") || "Título"} *
                  </Label>
                  <span className="text-[11px] text-muted-foreground tabular-nums">
                    {title.length}/80
                  </span>
                </div>
                <Input
                  id="task-title"
                  placeholder="Ej. Redactar el boletín dominical para los diáconos"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={80}
                  className="text-sm font-medium"
                  required
                  autoFocus
                />
              </div>

              {/* Description with 0/280 counter */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="task-description"
                    className="text-xs font-medium"
                  >
                    {t("tasks.form.description") || "Descripción"}
                  </Label>
                  <span className="text-[11px] text-muted-foreground tabular-nums">
                    {description.length}/280 caracteres
                  </span>
                </div>
                <Textarea
                  id="task-description"
                  placeholder="Describe qué se debe hacer, objetivos y posibles bloqueos..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={280}
                  rows={3}
                  className="text-sm resize-none"
                />
              </div>

              {/* 2-column Grid for Status & Tag */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Status */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">
                    {t("tasks.form.status") || "Estado"}
                  </Label>
                  <Select
                    value={status}
                    onValueChange={(v) => setStatus(v as TaskStatus)}
                  >
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue placeholder="Seleccionar estado" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="backlog">
                        <span className="flex items-center gap-2">
                          <span className="size-2 rounded-full bg-zinc-400" />
                          <span>{t("tasks.status.backlog") || "Backlog"}</span>
                        </span>
                      </SelectItem>
                      <SelectItem value="todo">
                        <span className="flex items-center gap-2">
                          <span className="size-2 rounded-full bg-blue-400" />
                          <span>{t("tasks.status.todo") || "Por hacer"}</span>
                        </span>
                      </SelectItem>
                      <SelectItem value="in_progress">
                        <span className="flex items-center gap-2">
                          <span className="size-2 rounded-full bg-amber-400" />
                          <span>
                            {t("tasks.status.in_progress") || "En progreso"}
                          </span>
                        </span>
                      </SelectItem>
                      <SelectItem value="in_review">
                        <span className="flex items-center gap-2">
                          <span className="size-2 rounded-full bg-purple-400" />
                          <span>
                            {t("tasks.status.in_review") || "En revisión"}
                          </span>
                        </span>
                      </SelectItem>
                      <SelectItem value="done">
                        <span className="flex items-center gap-2">
                          <span className="size-2 rounded-full bg-emerald-500" />
                          <span>{t("tasks.status.done") || "Completada"}</span>
                        </span>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Tag / Category */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-medium">
                      {t("tasks.form.tag") || "Categoría"}
                    </Label>
                    <button
                      type="button"
                      onClick={() => setIsTagDialogOpen(true)}
                      className="text-[11px] text-primary hover:underline font-medium"
                    >
                      + {t("tasks.tags.create_btn") || "Gestionar"}
                    </button>
                  </div>
                  <Select value={taskTagId} onValueChange={setTaskTagId}>
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue placeholder="Sin categoría" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">
                        <span className="text-muted-foreground italic">
                          {t("tasks.general.no_category") || "Sin categoría"}
                        </span>
                      </SelectItem>
                      {tags.map((tag) => (
                        <SelectItem key={tag.id} value={String(tag.id)}>
                          <span className="flex items-center gap-2">
                            <span
                              className="size-2 rounded-full shrink-0"
                              style={{ backgroundColor: tag.attributes.color }}
                            />
                            <span>{tag.attributes.name}</span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* 2-column Grid for Priority & Health */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Priority */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">
                    {t("tasks.form.priority") || "Prioridad"}
                  </Label>
                  <Select
                    value={priority}
                    onValueChange={(v) => setPriority(v as TaskPriority)}
                  >
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue placeholder="Prioridad" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">
                        <span className="flex items-center gap-2">
                          <Flag className="size-3.5 text-zinc-400" />
                          <span>{t("tasks.priority.low") || "Baja"}</span>
                        </span>
                      </SelectItem>
                      <SelectItem value="medium">
                        <span className="flex items-center gap-2">
                          <Flag className="size-3.5 text-blue-500" />
                          <span>{t("tasks.priority.medium") || "Media"}</span>
                        </span>
                      </SelectItem>
                      <SelectItem value="high">
                        <span className="flex items-center gap-2">
                          <Flag className="size-3.5 text-amber-500" />
                          <span>{t("tasks.priority.high") || "Alta"}</span>
                        </span>
                      </SelectItem>
                      <SelectItem value="urgent">
                        <span className="flex items-center gap-2">
                          <Flag className="size-3.5 text-rose-500" />
                          <span>{t("tasks.priority.urgent") || "Urgente"}</span>
                        </span>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Health */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">
                    {t("tasks.form.health") || "Salud"}
                  </Label>
                  <Select
                    value={health}
                    onValueChange={(v) => setHealth(v as TaskHealth)}
                  >
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue placeholder="Estado de salud" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="not_started">
                        <span className="flex items-center gap-2">
                          <span className="size-2 rounded-full bg-zinc-400" />
                          <span>
                            {t("tasks.health.not_started") || "Sin iniciar"}
                          </span>
                        </span>
                      </SelectItem>
                      <SelectItem value="on_track">
                        <span className="flex items-center gap-2">
                          <span className="size-2 rounded-full bg-emerald-500" />
                          <span>
                            {t("tasks.health.on_track") || "A tiempo"}
                          </span>
                        </span>
                      </SelectItem>
                      <SelectItem value="at_risk">
                        <span className="flex items-center gap-2">
                          <span className="size-2 rounded-full bg-amber-500" />
                          <span>
                            {t("tasks.health.at_risk") || "En riesgo"}
                          </span>
                        </span>
                      </SelectItem>
                      <SelectItem value="blocked">
                        <span className="flex items-center gap-2">
                          <span className="size-2 rounded-full bg-rose-500" />
                          <span>
                            {t("tasks.health.blocked") || "Bloqueada"}
                          </span>
                        </span>
                      </SelectItem>
                      <SelectItem value="waiting">
                        <span className="flex items-center gap-2">
                          <span className="size-2 rounded-full bg-purple-500" />
                          <span>
                            {t("tasks.health.waiting") || "En espera"}
                          </span>
                        </span>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Owner / Assignee */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">
                  {t("tasks.form.owner") || "Responsable"}
                </Label>
                <Select value={assignedTo} onValueChange={setAssignedTo}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue placeholder="Asignar a un usuario" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[220px]">
                    <SelectItem value="none">
                      <span className="flex items-center gap-2 text-muted-foreground italic">
                        <UserCheck className="size-3.5" />
                        <span>
                          {t("tasks.general.unassigned") || "Sin asignar"}
                        </span>
                      </span>
                    </SelectItem>
                    {users.map((u) => (
                      <SelectItem key={u.id} value={String(u.id)}>
                        <span className="flex items-center gap-2">
                          <UserAvatar
                            name={u.attributes.name}
                            avatar={u.attributes.avatar || undefined}
                            color={u.attributes.color}
                            className="size-5 text-[9px]"
                          />
                          <span className="font-medium text-xs">
                            {u.attributes.name}
                          </span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* 2-column Grid for Due Date & Completion Stepper */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Due Date */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">
                    {t("tasks.form.due_date") || "Fecha de entrega"}
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        className={cn(
                          "w-full h-9 justify-start text-left font-normal text-xs",
                          !dueDate && "text-muted-foreground",
                        )}
                      >
                        <CalendarIcon className="mr-2 size-3.5" />
                        {dueDate ? (
                          dueDate.toLocaleDateString(undefined, {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                        ) : (
                          <span>
                            {t("tasks.form.pick_date") || "Elegir fecha"}
                          </span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={dueDate}
                        onSelect={setDueDate}
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                {/* Completion Stepper */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">
                    {t("tasks.form.completion") || "Progreso"}
                  </Label>
                  <div className="flex items-center rounded-md border border-input bg-transparent h-9 px-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-7 shrink-0 text-muted-foreground"
                      onClick={() =>
                        setCompletion((prev) => Math.max(0, prev - 5))
                      }
                    >
                      <Minus className="size-3.5" />
                    </Button>
                    <div className="flex-1 text-center font-mono text-xs font-semibold tabular-nums">
                      {completion} %
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-7 shrink-0 text-muted-foreground"
                      onClick={() =>
                        setCompletion((prev) => Math.min(100, prev + 5))
                      }
                    >
                      <Plus className="size-3.5" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Linked to */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">
                  {t("tasks.form.linked_to") || "Vinculado a"}
                </Label>
                <Select value={linkedTo} onValueChange={setLinkedTo}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue placeholder="Sin vinculación" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">
                      <span className="flex items-center gap-2 text-muted-foreground italic">
                        <LinkIcon className="size-3.5" />
                        <span>
                          {t("tasks.form.no_link") || "Sin vinculación"}
                        </span>
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <SheetFooter className="p-4 sm:p-5 border-t border-border/60 flex flex-row items-center justify-between gap-3 bg-muted/10 mt-auto">
              <div>
                {isEditing && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="gap-1.5"
                    onClick={handleDelete}
                    disabled={isSaving || deleteTask.isPending}
                  >
                    {deleteTask.isPending ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="size-3.5" />
                    )}
                    <span>{t("tasks.actions.delete") || "Eliminar"}</span>
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => onOpenChange(false)}
                  disabled={isSaving || deleteTask.isPending}
                >
                  {t("tasks.actions.cancel") || "Cancelar"}
                </Button>
                <Button
                  type="submit"
                  variant="default"
                  size="sm"
                  disabled={isSaving || !title.trim() || deleteTask.isPending}
                >
                  {isSaving ? (
                    <span className="flex items-center gap-1.5">
                      <Loader2 className="size-3.5 animate-spin" />
                      <span>{t("tasks.general.saving") || "Guardando..."}</span>
                    </span>
                  ) : (
                    <span>
                      {isEditing
                        ? t("tasks.actions.update") || "Guardar cambios"
                        : t("tasks.actions.create") || "Crear tarea"}
                    </span>
                  )}
                </Button>
              </div>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      {/* Tag manager dialog */}
      <TaskTagDialog
        churchId={churchId}
        open={isTagDialogOpen}
        onOpenChange={setIsTagDialogOpen}
        onSelectTag={(tagId) => setTaskTagId(String(tagId))}
      />
    </>
  );
}
