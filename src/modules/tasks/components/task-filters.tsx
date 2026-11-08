"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { TaskFilters } from "../types";
import { useTaskTags } from "../hooks/useTasks";
import { useUsers } from "@/modules/users/hooks/useUsersQueries";
import { Search } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { TaskFiltersSelects } from "./task-filters-selects";
import { TaskFiltersActions } from "./task-filters-actions";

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

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
      <div className="flex flex-wrap items-center gap-2 flex-1">
        <div className="relative min-w-[200px] max-w-[280px] flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
          <Input
            placeholder={t("tasks.filters.search_placeholder")}
            value={filters.search || ""}
            onChange={(e) =>
              onFiltersChange({ ...filters, search: e.target.value || undefined })
            }
            className="pl-8 h-8 text-xs bg-card"
          />
        </div>
        <TaskFiltersSelects
          filters={filters}
          tags={tags}
          users={users}
          onFiltersChange={onFiltersChange}
        />
      </div>

      <TaskFiltersActions
        onNewTaskClick={onNewTaskClick}
        onManageTagsClick={onManageTagsClick}
      />
    </div>
  );
}
