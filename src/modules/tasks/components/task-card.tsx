"use client";

import React from "react";
import { TaskResource, TaskHealth, TaskPriority, TaskTagAttributes } from "../types";
import { UserAttributes } from "@/modules/users/types";
import UserAvatar from "@/components/user-avatar";
import { CalendarIcon, Flag } from "lucide-react";
import { cn } from "cn";
import { useTranslation } from "@/context/i18n-context";

interface TaskCardProps {
  task: TaskResource;
  onClick?: () => void;
  className?: string;
  isDragging?: boolean;
}

const HEALTH_CONFIG: Record<TaskHealth, { dotColor: string; defaultLabel: string }> = {
  not_started: { dotColor: "bg-zinc-400 dark:bg-zinc-500", defaultLabel: "Sin iniciar" },
  on_track: { dotColor: "bg-emerald-500", defaultLabel: "A tiempo" },
  at_risk: { dotColor: "bg-amber-500", defaultLabel: "En riesgo" },
  blocked: { dotColor: "bg-rose-500", defaultLabel: "Bloqueada" },
  waiting: { dotColor: "bg-purple-500", defaultLabel: "En espera" },
};

const PRIORITY_CONFIG: Record<
  TaskPriority,
  {
    className: string;
    flagColor: string;
    defaultLabel: string;
  }
> = {
  low: {
    className: "text-zinc-600 bg-zinc-100 border-zinc-200/80 dark:text-zinc-400 dark:bg-zinc-800/60 dark:border-zinc-700",
    flagColor: "text-zinc-400 dark:text-zinc-500",
    defaultLabel: "Baja",
  },
  medium: {
    className: "text-blue-700 bg-blue-50 border-blue-200/80 dark:text-blue-300 dark:bg-blue-950/40 dark:border-blue-800/60",
    flagColor: "text-blue-500",
    defaultLabel: "Media",
  },
  high: {
    className: "text-amber-700 bg-amber-50 border-amber-200/80 dark:text-amber-300 dark:bg-amber-950/40 dark:border-amber-800/60",
    flagColor: "text-amber-500",
    defaultLabel: "Alta",
  },
  urgent: {
    className: "text-rose-700 bg-rose-50 border-rose-200/80 dark:text-rose-300 dark:bg-rose-950/40 dark:border-rose-800/60 font-semibold",
    flagColor: "text-rose-500",
    defaultLabel: "Urgente",
  },
};

function getRelationAttributes<T>(rel: unknown): T | null {
  if (!rel || typeof rel !== "object") return null;
  if ("data" in rel && rel.data && typeof rel.data === "object" && "attributes" in rel.data) {
    return (rel.data as { attributes: T }).attributes;
  }
  if ("attributes" in rel && rel.attributes && typeof rel.attributes === "object") {
    return (rel as { attributes: T }).attributes;
  }
  return null;
}

export function TaskCard({ task, onClick, className, isDragging }: TaskCardProps) {
  const { t } = useTranslation();
  const attrs = task.attributes;

  // Resolve Tag
  const tagData = getRelationAttributes<TaskTagAttributes>(attrs.tag);
  const tagName = tagData?.name;
  const tagColor = tagData?.color || "#3B82F6";

  // Resolve Priority
  const priorityKey = (attrs.priority || "medium") as TaskPriority;
  const priorityConfig = PRIORITY_CONFIG[priorityKey] || PRIORITY_CONFIG.medium;
  const priorityLabel =
    t(`tasks.priority.${priorityKey}`) ||
    attrs.priority_label ||
    priorityConfig.defaultLabel;

  // Resolve Health
  const healthKey = (attrs.health || 'not_started') as TaskHealth;
  const healthConfig = HEALTH_CONFIG[healthKey] || HEALTH_CONFIG.not_started;
  const healthLabel = t(`tasks.health.${healthKey}`) || attrs.health_label || healthConfig.defaultLabel;

  // Resolve Assignee
  const assigneeData = getRelationAttributes<UserAttributes>(attrs.assignee);
  const assigneeName = assigneeData?.name || "";
  const assigneeAvatar = assigneeData?.avatar || undefined;
  const assigneeColor = assigneeData?.color || undefined;

  // Resolve Due Date
  const dueDateFormatted = React.useMemo(() => {
    if (!attrs.due_date) return null;
    try {
      const date = new Date(attrs.due_date + "T00:00:00");
      return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    } catch {
      return attrs.due_date;
    }
  }, [attrs.due_date]);

  // Completion SVG Progress Ring
  const completion = Math.min(100, Math.max(0, attrs.completion_percentage || 0));
  const radius = 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (completion / 100) * circumference;

  const progressColor =
    completion >= 75
      ? "text-emerald-500 dark:text-emerald-400"
      : completion >= 30
      ? "text-amber-500 dark:text-amber-400"
      : completion > 0
      ? "text-rose-500 dark:text-rose-400"
      : "text-zinc-300 dark:text-zinc-700";

  return (
    <div
      onClick={onClick}
      className={cn(
        "group relative flex flex-col rounded-xl border border-border/70 bg-card p-3.5 text-card-foreground shadow-xs transition-all duration-150 hover:border-border hover:shadow-sm cursor-grab active:cursor-grabbing select-none",
        isDragging && "opacity-40 border-dashed border-primary/50 shadow-none",
        className
      )}
    >
      {/* Top row: Category badge, Priority & Health dot */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
          {tagName ? (
            <span
              className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium tracking-tight truncate border"
              style={{
                backgroundColor: `${tagColor}18`,
                color: tagColor,
                borderColor: `${tagColor}30`,
              }}
            >
              {tagName}
            </span>
          ) : (
            <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium tracking-tight text-muted-foreground bg-muted/60 border border-transparent">
              {t("tasks.general.uncategorized") || "General"}
            </span>
          )}

          {/* Priority Badge */}
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium tracking-tight border",
              priorityConfig.className
            )}
            title={`${t("tasks.filters.priority") || "Prioridad"}: ${priorityLabel}`}
          >
            <Flag className={cn("size-2.5 shrink-0", priorityConfig.flagColor)} />
            <span>{priorityLabel}</span>
          </span>
        </div>

        {/* Health status */}
        <div className="flex items-center gap-1.5 shrink-0 text-[11px] text-muted-foreground font-medium">
          <span className={cn("size-2 rounded-full shrink-0", healthConfig.dotColor)} />
          <span className="truncate max-w-[85px]">{healthLabel}</span>
        </div>
      </div>

      {/* Middle: Title */}
      <div className="my-2.5">
        <h4
          className={cn(
            "text-sm font-semibold text-foreground/90 leading-snug line-clamp-2 group-hover:text-foreground",
            attrs.status === "done" && "line-through text-muted-foreground/80 font-normal"
          )}
        >
          {attrs.title}
        </h4>
        {attrs.description && (
          <p
            className={cn(
              "mt-1 text-xs text-muted-foreground line-clamp-1",
              attrs.status === "done" && "line-through opacity-70"
            )}
          >
            {attrs.description}
          </p>
        )}
      </div>

      {/* Bottom row: Assignee, Due date & Completion */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/50 text-xs text-muted-foreground">
        {/* Assignee */}
        <div className="flex items-center gap-1.5 min-w-0">
          {assigneeName ? (
            <>
              <UserAvatar
                name={assigneeName}
                avatar={assigneeAvatar}
                color={assigneeColor}
                className="size-5 shrink-0 text-[9px]"
              />
              <span className="truncate max-w-[95px] text-[11px] font-medium text-foreground/80">
                {assigneeName}
              </span>
            </>
          ) : (
            <span className="text-[11px] italic text-muted-foreground/70">
              {t("tasks.general.unassigned") || "Sin asignar"}
            </span>
          )}
        </div>

        {/* Right stats: Due date & Progress */}
        <div className="flex items-center gap-2.5 shrink-0">
          {dueDateFormatted && (
            <div className="flex items-center gap-1 text-[11px] font-medium">
              <CalendarIcon className="size-3 text-muted-foreground/70" />
              <span>{dueDateFormatted}</span>
            </div>
          )}

          {/* Circular SVG completion */}
          <div className="flex items-center gap-1.5 font-mono text-[11px] font-medium tabular-nums text-foreground/85">
            <svg className="size-3.5 -rotate-90 shrink-0" viewBox="0 0 24 24">
              {/* Background Track Circle */}
              <circle
                cx="12"
                cy="12"
                r={radius}
                stroke="currentColor"
                className="text-zinc-200 dark:text-zinc-800"
                strokeWidth="2.5"
                fill="none"
              />
              {/* Foreground Animated Progress Arc */}
              {completion > 0 && (
                <circle
                  cx="12"
                  cy="12"
                  r={radius}
                  stroke="currentColor"
                  className={cn("transition-all duration-500 ease-out", progressColor)}
                  strokeWidth="2.5"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="none"
                />
              )}
            </svg>
            <span
              className={cn(
                completion === 100 && "text-emerald-600 dark:text-emerald-400 font-semibold"
              )}
            >
              {completion}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
