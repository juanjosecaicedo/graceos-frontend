"use client";

import React, { useState, useMemo } from "react";
import { useTasks } from "../hooks/useTasks";
import { TasksKanban } from "./kanban-board";
import { TaskFiltersBar } from "./task-filters";
import { TaskFormSheet } from "./task-form-sheet";
import { TaskTagDialog } from "./task-tag-dialog";
import { TaskFilters, TaskResource, TaskStatus } from "../types";
import { useChurches } from "@/modules/churches/hooks/useChurchesQueries";
import { TasksHeaderBar } from "./tasks-header-bar";

export default function TasksContent() {
  const { data: churchesResponse } = useChurches({ page: 1, per_page: 50 });
  const churches = useMemo(() => churchesResponse?.data || [], [churchesResponse]);

  const [selectedChurchId, setSelectedChurchId] = useState<number | undefined>(undefined);
  const activeChurchId = useMemo(() => {
    if (selectedChurchId) return selectedChurchId;
    if (churches.length > 0) return Number(churches[0].id);
    return 1;
  }, [selectedChurchId, churches]);

  const [filters, setFilters] = useState<TaskFilters>({ church_id: activeChurchId });
  const effectiveFilters = useMemo(() => ({ ...filters, church_id: activeChurchId }), [filters, activeChurchId]);

  const { data: tasksResponse, isLoading } = useTasks(effectiveFilters);
  const tasks = tasksResponse?.data || [];

  const [sheetOpen, setSheetOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<TaskResource | null>(null);
  const [defaultColumnStatus, setDefaultColumnStatus] = useState<TaskStatus>("backlog");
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
      <TasksHeaderBar
        churches={churches}
        activeChurchId={activeChurchId}
        onSelectChurch={(id) => {
          setSelectedChurchId(id);
          setFilters((prev) => ({ ...prev, church_id: id }));
        }}
      />
      <TaskFiltersBar
        churchId={activeChurchId}
        filters={effectiveFilters}
        onFiltersChange={setFilters}
        onNewTaskClick={() => handleNewTask("backlog")}
        onManageTagsClick={() => setTagDialogOpen(true)}
      />
      <TasksKanban
        tasks={tasks}
        isLoading={isLoading}
        onEditTask={handleEditTask}
        onAddTaskToColumn={(colStatus) => handleNewTask(colStatus)}
      />
      <TaskFormSheet
        churchId={activeChurchId}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        taskToEdit={taskToEdit}
        defaultStatus={defaultColumnStatus}
      />
      <TaskTagDialog
        churchId={activeChurchId}
        open={tagDialogOpen}
        onOpenChange={setTagDialogOpen}
      />
    </div>
  );
}
