"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TaskFilters, TaskPriority } from "../types";
import { useTaskTags } from "../hooks/useTasks";
import { useUsers } from "@/modules/users/hooks/useUsersQueries";
import { Plus, Search, Tag, X } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

interface TaskFiltersBarProps {
  churchId: number;
  filters: TaskFilters;
  onFiltersChange: (filters: TaskFilters) => void;
  onNewTaskClick: () => void;
  onManageTagsClick: () => void;
}

export function TaskFiltersBar({
  churchId,
  filters,
  onFiltersChange,
  onNewTaskClick,
  onManageTagsClick,
}: TaskFiltersBarProps) {
  const { t } = useTranslation();
  const { data: tagsResponse } = useTaskTags({ church_id: churchId });
  const { data: usersResponse } = useUsers({ per_page: 100, is_active: "1" });

  const tags = tagsResponse?.data || [];
  const users = usersResponse?.data || [];

  const handleSearchChange = (val: string) => {
    onFiltersChange({ ...filters, search: val || undefined });
  };

  const handleTagChange = (val: string) => {
    onFiltersChange({
      ...filters,
      task_tag_id: val === "all" ? undefined : Number(val),
    });
  };

  const handleAssigneeChange = (val: string) => {
    onFiltersChange({
      ...filters,
      assigned_to: val === "all" ? undefined : Number(val),
    });
  };

  const handlePriorityChange = (val: string) => {
    onFiltersChange({
      ...filters,
      priority: val === "all" ? undefined : (val as TaskPriority),
    });
  };

  const hasActiveFilters = !!(
    filters.search ||
    filters.task_tag_id ||
    filters.assigned_to ||
    filters.priority
  );

  const clearFilters = () => {
    onFiltersChange({
      church_id: filters.church_id,
    });
  };

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
      {/* Search & Selectors */}
      <div className="flex flex-wrap items-center gap-2 flex-1">
        {/* Search */}
        <div className="relative min-w-[200px] max-w-[280px] flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
          <Input
            placeholder={t("tasks.filters.search_placeholder") || "Buscar tarea..."}
            value={filters.search || ""}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-8 h-8 text-xs bg-card"
          />
        </div>

        {/* Tag filter */}
        <Select
          value={filters.task_tag_id ? String(filters.task_tag_id) : "all"}
          onValueChange={handleTagChange}
        >
          <SelectTrigger className="h-8 text-xs w-[140px] bg-card">
            <SelectValue placeholder={t("tasks.filters.category") || "Categoría"} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("tasks.filters.all_categories") || "Todas las categorías"}</SelectItem>
            {tags.map((tag) => (
              <SelectItem key={tag.id} value={String(tag.id)}>
                <span className="flex items-center gap-1.5">
                  <span
                    className="size-2 rounded-full shrink-0"
                    style={{ backgroundColor: tag.attributes.color }}
                  />
                  <span>{tag.attributes.name}</span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Assignee filter */}
        <Select
          value={filters.assigned_to ? String(filters.assigned_to) : "all"}
          onValueChange={handleAssigneeChange}
        >
          <SelectTrigger className="h-8 text-xs w-[140px] bg-card">
            <SelectValue placeholder={t("tasks.filters.assignee") || "Responsable"} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("tasks.filters.all_assignees") || "Todos los responsables"}</SelectItem>
            {users.map((u) => (
              <SelectItem key={u.id} value={String(u.id)}>
                {u.attributes.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Priority filter */}
        <Select
          value={filters.priority || "all"}
          onValueChange={handlePriorityChange}
        >
          <SelectTrigger className="h-8 text-xs w-[120px] bg-card">
            <SelectValue placeholder={t("tasks.filters.priority") || "Prioridad"} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("tasks.filters.all_priorities") || "Todas"}</SelectItem>
            <SelectItem value="low">{t("tasks.priority.low") || "Baja"}</SelectItem>
            <SelectItem value="medium">{t("tasks.priority.medium") || "Media"}</SelectItem>
            <SelectItem value="high">{t("tasks.priority.high") || "Alta"}</SelectItem>
            <SelectItem value="urgent">{t("tasks.priority.urgent") || "Urgente"}</SelectItem>
          </SelectContent>
        </Select>

        {/* Clear button */}
        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-8 text-xs px-2 text-muted-foreground hover:text-foreground"
          >
            <X className="mr-1 size-3" />
            <span>{t("tasks.filters.clear") || "Limpiar"}</span>
          </Button>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 shrink-0">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onManageTagsClick}
          className="h-8 text-xs gap-1.5"
        >
          <Tag className="size-3.5" />
          <span>{t("tasks.actions.manage_tags") || "Categorías"}</span>
        </Button>

        <Button
          type="button"
          variant="default"
          size="sm"
          onClick={onNewTaskClick}
          className="h-8 text-xs gap-1.5 shadow-xs"
        >
          <Plus className="size-3.5" />
          <span>{t("tasks.actions.new_task") || "Nueva tarea"}</span>
        </Button>
      </div>
    </div>
  );
}
