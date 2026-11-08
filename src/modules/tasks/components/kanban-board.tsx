"use client";

import { useMemo, useState } from "react";
import {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnContent,
  KanbanItem,
  KanbanOverlay,
  type KanbanCommitMeta,
} from "@/components/reui/kanban";
import { TaskCard } from "./task-card";
import { TaskCardOverlay } from "./task-card-overlay";
import { TaskResource, TaskStatus } from "../types";
import { useTasksMutations } from "../hooks/useTasksMutations";
import { KanbanColumnHeader } from "./kanban-column-header";
import { COLUMN_KEYS, COLUMN_THEME } from "./kanban-constants";
import { cn } from "cn";

interface TasksKanbanProps {
  tasks: TaskResource[];
  isLoading?: boolean;
  onEditTask: (task: TaskResource) => void;
  onAddTaskToColumn: (status: TaskStatus) => void;
}

export function TasksKanban({ tasks, onEditTask, onAddTaskToColumn }: TasksKanbanProps) {
  const { reorderTask } = useTasksMutations();

  const grouped = useMemo(() => {
    const map: Record<string, TaskResource[]> = {
      backlog: [], todo: [], in_progress: [], in_review: [], done: [],
    };
    tasks.forEach((t) => {
      const s = (t.attributes.status as TaskStatus) || "backlog";
      if (map[s]) map[s].push(t);
    });
    return map;
  }, [tasks]);

  const [columns, setColumns] = useState(grouped);
  const [prevTasks, setPrevTasks] = useState(tasks);
  if (tasks !== prevTasks) {
    setPrevTasks(tasks);
    setColumns(grouped);
  }

  const handleCommit = (_val: Record<string, TaskResource[]>, meta: KanbanCommitMeta<TaskResource>) => {
    if (meta.kind === "item") {
      const taskId = String(meta.event.active.id);
      const newStatus = meta.overContainer as TaskStatus;
      reorderTask.mutate({ id: taskId, data: { status: newStatus, order: meta.overIndex } });
    }
  };

  return (
    <Kanban value={columns} onValueChange={setColumns} getItemValue={(t) => String(t.id)} onValueCommit={handleCommit}>
      <KanbanBoard className="flex gap-4 overflow-x-auto pb-4 pt-1 items-start min-h-[500px]">
        {COLUMN_KEYS.map((status) => {
          const colTasks = columns[status] || [];
          const theme = COLUMN_THEME[status];
          return (
            <KanbanColumn key={status} value={status} className={cn("w-72 shrink-0 rounded-xl border p-2 flex flex-col gap-2 shadow-2xs", theme.bgClass, theme.borderClass)}>
              <KanbanColumnHeader status={status} count={colTasks.length} onAddTaskToColumn={onAddTaskToColumn} />
              <KanbanColumnContent value={status} className="flex flex-col gap-2 min-h-[120px]">
                {colTasks.map((task) => (
                  <KanbanItem key={task.id} value={String(task.id)}>
                    <TaskCard task={task} onClick={() => onEditTask(task)} />
                  </KanbanItem>
                ))}
              </KanbanColumnContent>
            </KanbanColumn>
          );
        })}
      </KanbanBoard>
      <KanbanOverlay>
        {({ value, variant }) => {
          if (variant === "item") {
            const activeTask = tasks.find((t) => String(t.id) === String(value));
            if (activeTask) return <TaskCardOverlay task={activeTask} />;
          }
          return null;
        }}
      </KanbanOverlay>
    </Kanban>
  );
}
