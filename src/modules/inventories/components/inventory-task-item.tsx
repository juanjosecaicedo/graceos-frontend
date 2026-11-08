"use client";

import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Calendar, Flag } from "lucide-react";
import UserAvatar from "@/components/user-avatar";
import { formatInventoryDate } from "../utils/format";
import { TaskResource } from "@/modules/tasks/types";

const STATUS_VARIANT: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  backlog: "outline", todo: "secondary", in_progress: "default", in_review: "secondary", done: "outline",
};

const PRIORITY_COLOR: Record<string, string> = {
  low: "text-zinc-500", medium: "text-blue-600", high: "text-amber-600", urgent: "text-rose-600",
};

interface Props {
  task: TaskResource;
  locale: string;
  t: (key: string, values?: Record<string, string | number>) => string;
}

export function InventoryTaskItem({ task, locale, t }: Props) {
  const attr = task.attributes;
  const statusVariant = STATUS_VARIANT[attr.status] ?? "outline";
  const statusLabel = attr.status in STATUS_VARIANT ? t(`inventories.tasks.statuses.${attr.status}`) : attr.status_label || attr.status;
  const priorityColor = PRIORITY_COLOR[attr.priority] ?? "text-muted-foreground";
  const priorityLabel = attr.priority in PRIORITY_COLOR ? t(`inventories.tasks.priorities.${attr.priority}`) : attr.priority_label || attr.priority;

  const assigneeResource = attr.assignee ? ("data" in attr.assignee ? attr.assignee.data : attr.assignee) : null;
  const assigneeAttr = assigneeResource?.attributes;
  const tagResource = attr.tag ? ("data" in attr.tag ? attr.tag.data : attr.tag) : null;
  const tagName = tagResource?.attributes?.name || t("inventories.tasks.default_tag");
  const completionPercent = attr.completion_percentage || 0;

  return (
    <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-muted/30 transition-colors">
      <div className="space-y-1.5 min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant={statusVariant} className="text-[10px] px-2 py-0">{statusLabel}</Badge>
          <span className={`text-[11px] font-semibold flex items-center gap-1 ${priorityColor}`}>
            <Flag className="size-3" aria-hidden="true" />{priorityLabel}
          </span>
          {attr.tag && <span className="text-[11px] text-muted-foreground font-medium">• {tagName}</span>}
        </div>
        <p className="text-xs font-semibold text-foreground truncate">{attr.title}</p>
        {attr.description && <p className="text-[11px] text-muted-foreground line-clamp-1">{attr.description}</p>}
      </div>

      <div className="flex items-center gap-4 shrink-0 text-xs text-muted-foreground">
        {attr.due_date && (
          <div className="flex items-center gap-1 text-[11px]">
            <Calendar className="size-3" aria-hidden="true" />
            <span>{formatInventoryDate(attr.due_date, locale)}</span>
          </div>
        )}
        {assigneeAttr ? (
          <div className="flex items-center gap-1.5">
            <UserAvatar avatar={assigneeAttr.avatar ?? undefined} name={assigneeAttr.name} className="size-5" />
            <span className="text-[11px] font-medium text-foreground max-w-[120px] truncate">{assigneeAttr.name}</span>
          </div>
        ) : (
          <span className="text-[11px] text-muted-foreground italic">{t("inventories.detail.unassigned")}</span>
        )}
        <div className="w-16 hidden md:block">
          <Progress value={completionPercent} aria-label={t("inventories.tasks.progress_aria", { title: attr.title, percent: completionPercent })} className="h-1.5" />
          <span className="text-[9px] text-muted-foreground block text-right mt-0.5 tabular-nums">{completionPercent}%</span>
        </div>
      </div>
    </div>
  );
}

