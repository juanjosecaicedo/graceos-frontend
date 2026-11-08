"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TaskFilters, TaskPriority, TaskTagResource } from "../types";
import { UserResource } from "@/modules/users/types";
import { X } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

interface TaskFiltersSelectsProps {
  filters: TaskFilters;
  tags: TaskTagResource[];
  users: UserResource[];
  onFiltersChange: (filters: TaskFilters) => void;
}

export function TaskFiltersSelects({ filters, tags, users, onFiltersChange }: TaskFiltersSelectsProps) {
  const { t } = useTranslation();
  const hasActive = !!(filters.search || filters.task_tag_id || filters.assigned_to || filters.priority);

  return (
    <>
      <Select
        value={filters.task_tag_id ? String(filters.task_tag_id) : "all"}
        onValueChange={(val) => onFiltersChange({ ...filters, task_tag_id: val === "all" ? undefined : Number(val) })}
      >
        <SelectTrigger className="h-8 text-xs w-[140px] bg-card"><SelectValue placeholder={t("tasks.filters.category")} /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t("tasks.filters.all_categories")}</SelectItem>
          {tags.map((tag) => (
            <SelectItem key={tag.id} value={String(tag.id)}>
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-full shrink-0" style={{ backgroundColor: tag.attributes.color }} /><span>{tag.attributes.name}</span></span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.assigned_to ? String(filters.assigned_to) : "all"}
        onValueChange={(val) => onFiltersChange({ ...filters, assigned_to: val === "all" ? undefined : Number(val) })}
      >
        <SelectTrigger className="h-8 text-xs w-[140px] bg-card"><SelectValue placeholder={t("tasks.filters.assignee")} /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t("tasks.filters.all_assignees")}</SelectItem>
          {users.map((u) => <SelectItem key={u.id} value={String(u.id)}>{u.attributes.name}</SelectItem>)}
        </SelectContent>
      </Select>

      <Select
        value={filters.priority || "all"}
        onValueChange={(val) => onFiltersChange({ ...filters, priority: val === "all" ? undefined : (val as TaskPriority) })}
      >
        <SelectTrigger className="h-8 text-xs w-[120px] bg-card"><SelectValue placeholder={t("tasks.filters.priority")} /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t("tasks.filters.all_priorities")}</SelectItem>
          <SelectItem value="low">{t("tasks.priority.low")}</SelectItem>
          <SelectItem value="medium">{t("tasks.priority.medium")}</SelectItem>
          <SelectItem value="high">{t("tasks.priority.high")}</SelectItem>
          <SelectItem value="urgent">{t("tasks.priority.urgent")}</SelectItem>
        </SelectContent>
      </Select>

      {hasActive && (
        <Button type="button" variant="ghost" size="sm" onClick={() => onFiltersChange({ church_id: filters.church_id })} className="h-8 text-xs px-2 text-muted-foreground hover:text-foreground">
          <X className="mr-1 size-3" /><span>{t("tasks.filters.clear")}</span>
        </Button>
      )}
    </>
  );
}
