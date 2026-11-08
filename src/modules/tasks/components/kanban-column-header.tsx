"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { TaskStatus } from "../types";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import { COLUMN_THEME } from "./kanban-constants";

interface KanbanColumnHeaderProps {
  status: TaskStatus;
  count: number;
  onAddTaskToColumn: (status: TaskStatus) => void;
}

export function KanbanColumnHeader({
  status,
  count,
  onAddTaskToColumn,
}: KanbanColumnHeaderProps) {
  const { t } = useTranslation();
  const theme = COLUMN_THEME[status];

  return (
    <div className="flex items-center justify-between pb-1.5 px-0.5">
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold text-foreground uppercase tracking-wide">
          {t(`tasks.status.${status}`)}
        </span>
        <span
          className={cn(
            "text-[11px] font-medium px-1.5 py-0.5 rounded-full border leading-none",
            theme.badgeClass
          )}
        >
          {count}
        </span>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => onAddTaskToColumn(status)}
        className={cn(
          "h-6 w-6 rounded-md border text-muted-foreground hover:text-foreground transition-colors",
          theme.quickAddClass
        )}
        title={t("tasks.actions.new_task")}
      >
        <Plus className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}

