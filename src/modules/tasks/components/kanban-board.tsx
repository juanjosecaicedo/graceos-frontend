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
import { cn } from "cn";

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

const COLUMN_THEME: Record<
  TaskStatus,
  {
    bgClass: string;
    borderClass: string;
    badgeClass: string;
    quickAddClass: string;
  }
> = {
  backlog: {
    bgClass: "bg-zinc-500/[0.04] dark:bg-zinc-900/40",
    borderClass: "border-zinc-200/80 dark:border-zinc-800/60",
    badgeClass: "bg-background text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700",
    quickAddClass: "hover:bg-zinc-200/40 dark:hover:bg-zinc-800/40 border-zinc-300/60 dark:border-zinc-700/60",
  },
  todo: {
    bgClass: "bg-amber-500/[0.05] dark:bg-amber-950/20",
    borderClass: "border-amber-200/80 dark:border-amber-900/40",
    badgeClass: "bg-background text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800",
    quickAddClass: "hover:bg-amber-100/50 dark:hover:bg-amber-900/30 border-amber-300/60 dark:border-amber-800/50",
  },
  in_progress: {
    bgClass: "bg-blue-500/[0.04] dark:bg-blue-950/20",
    borderClass: "border-blue-200/80 dark:border-blue-900/40",
    badgeClass: "bg-background text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800",
    quickAddClass: "hover:bg-blue-100/50 dark:hover:bg-blue-900/30 border-blue-300/60 dark:border-blue-800/50",
  },
  in_review: {
    bgClass: "bg-purple-500/[0.05] dark:bg-purple-950/20",
    borderClass: "border-purple-200/80 dark:border-purple-900/40",
    badgeClass: "bg-background text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800",
    quickAddClass: "hover:bg-purple-100/50 dark:hover:bg-purple-900/30 border-purple-300/60 dark:border-purple-800/50",
  },
  done: {
    bgClass: "bg-emerald-500/[0.05] dark:bg-emerald-950/20",
    borderClass: "border-emerald-200/80 dark:border-emerald-900/40",
    badgeClass: "bg-background text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
    quickAddClass: "hover:bg-emerald-100/50 dark:hover:bg-emerald-900/30 border-emerald-300/60 dark:border-emerald-800/50",
  },
};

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
        {COLUMN_KEYS.map((k) => {
          const theme = COLUMN_THEME[k];
          return (
            <div
              key={k}
              className={cn(
                "flex flex-col rounded-2xl border p-3 h-[450px] animate-pulse space-y-3",
                theme.bgClass,
                theme.borderClass
              )}
            >
              <div className="h-6 bg-muted/60 rounded-md w-2/3" />
              <div className="h-28 bg-card/80 rounded-xl border border-border/50" />
              <div className="h-28 bg-card/80 rounded-xl border border-border/50" />
            </div>
          );
        })}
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
            const theme = COLUMN_THEME[colKey];
            return (
              <KanbanColumn
                key={colKey}
                value={colKey}
                className={cn(
                  "flex flex-col rounded-2xl border p-3 min-h-[160px] shadow-2xs transition-all duration-200",
                  theme.bgClass,
                  theme.borderClass
                )}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 px-1 text-sm font-semibold select-none">
                  <div className="flex items-center gap-2">
                    <span className="text-foreground/90 font-medium tracking-tight">
                      {title}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center justify-center rounded-full px-2 py-0.5 text-xs font-semibold shadow-2xs tabular-nums border",
                        theme.badgeClass
                      )}
                    >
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
                  className="flex flex-col gap-2.5 min-h-[80px] flex-1 pb-2"
                >
                  {items.length === 0 ? (
                    <div className="flex items-center justify-center rounded-xl border border-border/60 bg-card/75 dark:bg-card/50 h-24 text-center select-none shadow-2xs">
                      <span className="text-xs text-muted-foreground/75 font-medium">
                        {t("tasks.general.no_cards") || "Sin tarjetas"}
                      </span>
                    </div>
                  ) : (
                    items.map((task) => (
                      <KanbanItem key={task.id} value={String(task.id)}>
                        <TaskCard task={task} onClick={() => onEditTask(task)} />
                      </KanbanItem>
                    ))
                  )}
                </KanbanColumnContent>

                {/* Quick Add Task Button */}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onAddTaskToColumn(colKey)}
                  className={cn(
                    "w-full mt-2 justify-start text-xs text-muted-foreground hover:text-foreground border border-dashed transition-colors",
                    theme.quickAddClass
                  )}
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
