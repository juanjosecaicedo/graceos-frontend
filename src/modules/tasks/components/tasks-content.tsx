"use client";

import React, { useState, useMemo } from "react";
import { useTasks } from "../hooks/useTasks";
import { TasksKanban } from "./kanban-board";
import { TaskFiltersBar } from "./task-filters";
import { TaskFormSheet } from "./task-form-sheet";
import { TaskTagDialog } from "./task-tag-dialog";
import { TaskFilters, TaskResource, TaskStatus } from "../types";
import { useChurches } from "@/modules/churches/hooks/useChurchesQueries";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Building2 } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

export default function TasksContent() {
  const { t } = useTranslation();

  // Load churches for multi-tenancy context
  const { data: churchesResponse } = useChurches({ page: 1, per_page: 50 });
  const churches = churchesResponse?.data || [];

  const [selectedChurchId, setSelectedChurchId] = useState<number | undefined>(undefined);

  // Automatically select the first church once loaded
  const activeChurchId = useMemo(() => {
    if (selectedChurchId) return selectedChurchId;
    if (churches.length > 0) return Number(churches[0].id);
    return 1;
  }, [selectedChurchId, churches]);

  // Filters state
  const [filters, setFilters] = useState<TaskFilters>({
    church_id: activeChurchId,
  });

  // Keep filters in sync with selected church
  const effectiveFilters: TaskFilters = useMemo(() => ({
    ...filters,
    church_id: activeChurchId,
  }), [filters, activeChurchId]);

  // Load tasks for Kanban board
  const { data: tasksResponse, isLoading } = useTasks(effectiveFilters);
  const tasks = tasksResponse?.data || [];

  // Sheet states for task create/edit
  const [sheetOpen, setSheetOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<TaskResource | null>(null);
  const [defaultColumnStatus, setDefaultColumnStatus] = useState<TaskStatus>("backlog");

  // Tag manager dialog state
  const [tagDialogOpen, setTagDialogOpen] = useState(false);

  const handleNewTask = (status: TaskStatus = "backlog") => {
    setTaskToEdit(null);
    setDefaultColumnStatus(status);
    setSheetOpen(true);
  };

  const handleEditTask = (task: TaskResource) => {
    setTaskToEdit(task);
    setSheetOpen(true);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Church Selector Header if multiple churches */}
      {churches.length > 1 && (
        <div className="flex items-center justify-between p-3 rounded-xl bg-card border border-border/60">
          <div className="flex items-center gap-2">
            <Building2 className="size-4 text-primary" />
            <span className="text-xs font-medium text-muted-foreground">
              {t("tasks.general.active_church") || "Congregación activa:"}
            </span>
          </div>
          <Select
            value={String(activeChurchId)}
            onValueChange={(val) => {
              const id = Number(val);
              setSelectedChurchId(id);
              setFilters((prev) => ({ ...prev, church_id: id }));
            }}
          >
            <SelectTrigger className="w-[220px] h-8 text-xs font-medium">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {churches.map((church) => (
                <SelectItem key={church.id} value={String(church.id)}>
                  {church.attributes.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Filters Bar & Actions */}
      <TaskFiltersBar
        churchId={activeChurchId}
        filters={effectiveFilters}
        onFiltersChange={setFilters}
        onNewTaskClick={() => handleNewTask("backlog")}
        onManageTagsClick={() => setTagDialogOpen(true)}
      />

      {/* ReUI Kanban Board */}
      <TasksKanban
        tasks={tasks}
        isLoading={isLoading}
        onEditTask={handleEditTask}
        onAddTaskToColumn={(colStatus) => handleNewTask(colStatus)}
      />

      {/* Task Creation & Edition Slide-over Sheet */}
      <TaskFormSheet
        churchId={activeChurchId}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        taskToEdit={taskToEdit}
        defaultStatus={defaultColumnStatus}
      />

      {/* Tag Management Dialog */}
      <TaskTagDialog
        churchId={activeChurchId}
        open={tagDialogOpen}
        onOpenChange={setTagDialogOpen}
      />
    </div>
  );
}
