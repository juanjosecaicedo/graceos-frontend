"use client";

import React from "react";
import { CalendarIcon } from "lucide-react";
import { UserAttributes } from "@/modules/users/types";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";

interface TaskCardFooterProps {
  dueDate: string | null;
  completion: number;
  assigneeAttr: UserAttributes | null;
}

export function TaskCardFooter({
  dueDate,
  completion,
  assigneeAttr,
}: TaskCardFooterProps) {
  const { t } = useTranslation();
  const isOverdue = dueDate && new Date(dueDate) < new Date();

  return (
    <div className="flex items-center justify-between pt-1 border-t border-border/50 text-[11px] text-muted-foreground gap-2">
      <div className="flex items-center gap-2">
        {dueDate ? (
          <span
            className={cn(
              "flex items-center gap-1 font-medium",
              isOverdue && "text-rose-600 dark:text-rose-400"
            )}
          >
            <CalendarIcon className="size-3" />
            {dueDate}
          </span>
        ) : (
          <span className="text-[10px] text-muted-foreground/60 italic">
            {t("tasks.general.no_due_date")}
          </span>
        )}
        {completion > 0 && (
          <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
            {completion}%
          </span>
        )}
      </div>

      {assigneeAttr ? (
        <div className="flex items-center gap-1.5 shrink-0" title={assigneeAttr.name}>
          <UserAvatar
            name={assigneeAttr.name}
            avatar={assigneeAttr.avatar || undefined}
            className="size-5 text-[9px]"
          />
          <span className="max-w-[70px] truncate text-[11px]">
            {assigneeAttr.name.split(" ")[0]}
          </span>
        </div>
      ) : (
        <span className="text-[10px] text-muted-foreground/60 italic">
          {t("tasks.general.unassigned")}
        </span>
      )}
    </div>
  );
}
