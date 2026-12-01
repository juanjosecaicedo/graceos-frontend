"use client";

import React from "react";
import { Flag } from "lucide-react";
import { TaskHealth, TaskPriority, TaskTagAttributes } from "../types";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import { HEALTH_CONFIG, PRIORITY_CONFIG } from "./task-card-constants";

interface TaskCardHeaderProps {
  tagAttr: TaskTagAttributes | null;
  priority: TaskPriority;
  health: TaskHealth;
}

export function TaskCardHeader({
  tagAttr,
  priority,
  health,
}: TaskCardHeaderProps) {
  const { t } = useTranslation();
  const priorityInfo = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.medium;
  const healthInfo = HEALTH_CONFIG[health] || HEALTH_CONFIG.not_started;

  return (
    <div className="flex items-center justify-between gap-1.5 flex-wrap">
      <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
        {tagAttr && (
          <span
            className="text-[10px] font-semibold px-2 py-0.5 rounded-md truncate max-w-[130px] shadow-2xs"
            style={{
              backgroundColor: `${tagAttr.color}15`,
              color: tagAttr.color,
              borderColor: `${tagAttr.color}40`,
              borderWidth: "1px",
            }}
          >
            {tagAttr.name}
          </span>
        )}
        <span
          className={cn(
            "text-[10px] font-medium px-1.5 py-0.5 rounded-md border flex items-center gap-1 leading-none",
            priorityInfo.className
          )}
        >
          <Flag className={cn("size-2.5", priorityInfo.flagColor)} />
          {t(priorityInfo.defaultLabel)}
        </span>
      </div>
      <span
        className="flex items-center gap-1 text-[11px] text-muted-foreground"
        title={t(healthInfo.defaultLabel)}
      >
        <span
          className={cn("size-1.5 rounded-full shrink-0", healthInfo.dotColor)}
        />
        <span className="hidden sm:inline text-[10px]">
          {t(healthInfo.defaultLabel)}
        </span>
      </span>
    </div>
  );
}

