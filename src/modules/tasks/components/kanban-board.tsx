"use client";

import { useMemo, useState, useEffect } from "react";
import {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnContent,
  KanbanColumnHandle,
  KanbanItem,
  KanbanOverlay,
  type KanbanCommitMeta,
} from "@/components/reui/kanban";
import { TaskCard } from "./task-card";
import { TaskCardOverlay } from "./task-card-overlay";
import { TaskResource, TaskStatus } from "../types";
import { useTasksMutations } from "../hooks/useTasksMutations";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Plus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslation } from "@/context/i18n-context";

interface TasksKanbanProps {
  tasks: TaskResource[];
  isLoading?: boolean;
  onEditTask: (task: TaskResource) => void;
  onAddTaskToColumn: (status: TaskStatus) => void;
}

const COLUMN_KEYS: TaskStatus[] = [
  "backlog",
  "todo",
  "in_progress",
  "in_review",
  "done",
];

export function TasksKanban({
  tasks,
  isLoading,
  onEditTask,
  onAddTaskToColumn,
}: TasksKanbanProps) {
  const { t } = useTranslation();
  const { reorderTask } = useTasksMutations();

  // Column definitions with translated titles
  const columnDefs = useMemo(
    () => [
      {
        key: "backlog" as TaskStatus,
        title: `1. ${t("tasks.status.backlog") || "Backlog"}`,
      },
      {
        key: "todo" as TaskStatus,
        title: `2. ${t("tasks.status.todo") || "Por hacer"}`,
      },
      {
        key: "in_progress" as TaskStatus,
        title: `3. ${t("tasks.status.in_progress") || "En progreso"}`,
      },
      {
        key: "in_review" as TaskStatus,
        title: `4. ${t("tasks.status.in_review") || "En revisión"}`,
      },
      {
        key: "done" as TaskStatus,
        title: `5. ${t("tasks.status.done") || "Completada"}`,
      },
    ],
    [t],
  );

  // Group tasks by status
  const groupedTasks = useMemo(() => {
    const record: Record<string, TaskResource[]> = {
      backlog: [],
      todo: [],
      in_progress: [],
      in_review: [],
      done: [],
    };

    tasks.forEach((task) => {
      const st = task.attributes.status;
      if (record[st]) {
        record[st].push(task);
      } else {
        record.backlog.push(task);
      }
    });

    // Sort each column by order
    Object.keys(record).forEach((col) => {
      record[col].sort(
        (a, b) => (a.attributes.order ?? 0) - (b.attributes.order ?? 0),
      );
    });

    return record;
  }, [tasks]);

  const [columns, setColumns] =
    useState<Record<string, TaskResource[]>>(groupedTasks);

  // Sync state when incoming tasks change
  useEffect(() => {
    setColumns(groupedTasks);
  }, [groupedTasks]);

  // Handle Drag Commit
  const handleCommit = (
    _value: Record<string, TaskResource[]>,
    meta: KanbanCommitMeta<TaskResource>,
  ) => {
    if (meta.kind === "item") {
      const taskId = String(meta.event.active.id);
      const newStatus = meta.overContainer as TaskStatus;
      const newIndex = meta.overIndex;

      reorderTask.mutate({
        id: taskId,
        data: {
          status: newStatus,
          order: newIndex,
        },
      });
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">
        {COLUMN_KEYS.map((k) => (
          <div
            key={k}
            className="flex flex-col rounded-2xl bg-muted/30 p-3 h-[450px] animate-pulse space-y-3"
          >
            <div className="h-6 bg-muted/60 rounded-md w-2/3" />
            <div className="h-28 bg-muted/50 rounded-xl" />
            <div className="h-28 bg-muted/50 rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto pb-6">
      <Kanban
        value={columns}
        onValueChange={setColumns}
        onValueCommit={handleCommit}
        getItemValue={(item) => String(item.id)}
      >
        <KanbanBoard className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4 min-w-[1100px] items-start">
          {columnDefs.map(({ key: colKey, title }) => {
            const items = columns[colKey] || [];
            return (
              <KanbanColumn
                key={colKey}
                value={colKey}
                className="flex flex-col rounded-2xl bg-muted/35 border border-border/40 p-3 min-h-[600px] shadow-2xs"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 px-1 text-sm font-semibold select-none">
                  <div className="flex items-center gap-2">
                    <span className="text-foreground/90 font-medium tracking-tight">
                      {title}
                    </span>
                    <span className="inline-flex items-center justify-center rounded-full bg-background/90 text-foreground/80 px-2 py-0.5 text-xs font-semibold shadow-2xs tabular-nums border border-border/50">
                      {items.length}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7 text-muted-foreground hover:text-foreground"
                        >
                          <MoreHorizontal className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => onAddTaskToColumn(colKey)}
                        >
                          <Plus className="mr-2 size-3.5" />
                          <span>
                            {t("tasks.actions.add_task") || "Añadir tarea aquí"}
                          </span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>

                    <KanbanColumnHandle aria-label="Mover columna" />
                  </div>
                </div>

                {/* Column Content Droppable Area */}
                <KanbanColumnContent
                  value={colKey}
                  className="flex flex-col gap-2.5 min-h-[160px] flex-1 pb-2"
                >
                  {items.map((task) => (
                    <KanbanItem key={task.id} value={String(task.id)}>
                      <TaskCard task={task} onClick={() => onEditTask(task)} />
                    </KanbanItem>
                  ))}
                </KanbanColumnContent>

                {/* Quick Add Task Button */}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onAddTaskToColumn(colKey)}
                  className="w-full mt-2 justify-start text-xs text-muted-foreground hover:text-foreground hover:bg-background/60 border border-dashed border-border/40"
                >
                  <Plus className="mr-1.5 size-3.5" />
                  <span>{t("tasks.actions.quick_add") || "Agregar tarea"}</span>
                </Button>
              </KanbanColumn>
            );
          })}
        </KanbanBoard>

        {/* Drag Overlay with custom card preview */}
        <KanbanOverlay>
          {({ value, variant }) => {
            if (variant === "item") {
              const activeTask = tasks.find(
                (t) => String(t.id) === String(value),
              );
              if (activeTask) {
                return <TaskCardOverlay task={activeTask} />;
              }
            }
            return null;
          }}
        </KanbanOverlay>
      </Kanban>
    </div>
  );
}
