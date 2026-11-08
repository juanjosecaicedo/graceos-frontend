"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Check, Pencil, Trash2 } from "lucide-react";
import { TaskTagResource } from "../types";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";

interface TaskTagListItemProps {
  tag: TaskTagResource;
  isDeleting: boolean;
  onSelectTag?: (tagId: number) => void;
  onEdit: (tag: TaskTagResource) => void;
  onDelete: (tag: TaskTagResource) => void;
}

export function TaskTagListItem({
  tag,
  isDeleting,
  onSelectTag,
  onEdit,
  onDelete,
}: TaskTagListItemProps) {
  const { t } = useTranslation();
  const color = tag.attributes.color || "#3B82F6";

  return (
    <div
      onClick={() => onSelectTag?.(Number(tag.id))}
      className={cn(
        "group relative flex items-center justify-between rounded-xl border border-border/60 bg-card p-3 transition-all duration-150 hover:border-border hover:shadow-xs",
        onSelectTag && "cursor-pointer hover:bg-muted/40 hover:border-primary/40"
      )}
    >
      <div className="flex items-start gap-3 min-w-0 flex-1 pr-3">
        <div className="size-3.5 rounded-full shrink-0 mt-0.5 shadow-2xs ring-2 ring-background" style={{ backgroundColor: color }} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-foreground tracking-tight truncate">{tag.attributes.name}</span>
            <span className="inline-flex items-center rounded-md px-1.5 py-0.2 text-[10px] font-medium border shrink-0" style={{ backgroundColor: `${color}15`, color, borderColor: `${color}30` }}>
              {tag.attributes.name}
            </span>
          </div>
          {tag.attributes.description && <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{tag.attributes.description}</p>}
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {onSelectTag && (
          <Button type="button" variant="secondary" size="sm" className="h-7 text-xs px-2.5 gap-1 font-medium" onClick={(e) => { e.stopPropagation(); onSelectTag(Number(tag.id)); }}>
            <Check className="size-3" />
            <span>{t("tasks.actions.select")}</span>
          </Button>
        )}
        <Button type="button" variant="ghost" size="icon" className="size-7 text-muted-foreground hover:text-foreground hover:bg-muted" title={t("tasks.actions.edit")} onClick={(e) => { e.stopPropagation(); onEdit(tag); }}>
          <Pencil className="size-3.5" />
        </Button>
        <Button type="button" variant="ghost" size="icon" className="size-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10" title={t("tasks.actions.delete")} onClick={(e) => { e.stopPropagation(); onDelete(tag); }} disabled={isDeleting}>
          <Trash2 className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}

