"use client";

import React from "react";
import {
  TaskResource,
  TaskHealth,
  TaskPriority,
  TaskTagAttributes,
} from "../types";
import { UserAttributes } from "@/modules/users/types";
import { cn } from "cn";
import { TaskCardHeader } from "./task-card-header";
import { TaskCardFooter } from "./task-card-footer";
import { getRelationAttributes } from "./task-card-constants";

interface TaskCardProps {
  task: TaskResource;
  onClick?: () => void;
  className?: string;
  isDragging?: boolean;
}

export function TaskCard({
  task,
  onClick,
  className,
  isDragging = false,
}: TaskCardProps) {
  const a = task.attributes;
  const tagAttr = getRelationAttributes<TaskTagAttributes>(a.tag);
  const assigneeAttr = getRelationAttributes<UserAttributes>(a.assignee);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
      className={cn(
        "group relative flex flex-col gap-2 rounded-lg border bg-card p-3 text-card-foreground shadow-2xs hover:shadow-xs hover:border-zinc-300 dark:hover:border-zinc-700 transition-all cursor-pointer select-none",
        isDragging && "opacity-60 shadow-lg ring-2 ring-primary/40",
        className
      )}
    >
      <TaskCardHeader
        tagAttr={tagAttr}
        priority={a.priority as TaskPriority}
        health={a.health as TaskHealth}
      />

      <div className="flex flex-col gap-1">
        <h4 className="text-xs font-semibold text-foreground line-clamp-2 leading-snug">
          {a.title}
        </h4>
        {a.description && (
          <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">
            {a.description}
          </p>
        )}
      </div>

      <TaskCardFooter
        dueDate={a.due_date}
        completion={a.completion_percentage}
        assigneeAttr={assigneeAttr}
      />
    </div>
  );
}
