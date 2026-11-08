"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Plus, Tag } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

interface TaskFiltersActionsProps {
  onNewTaskClick: () => void;
  onManageTagsClick: () => void;
}

export function TaskFiltersActions({
  onNewTaskClick,
  onManageTagsClick,
}: TaskFiltersActionsProps) {
  const { t } = useTranslation();

  return (
    <div className="flex items-center gap-2 shrink-0">
      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={onManageTagsClick}
        className="h-8 text-xs gap-1.5"
      >
        <Tag className="size-3.5" />
        <span>{t("tasks.actions.manage_tags")}</span>
      </Button>

      <Button
        type="button"
        variant="default"
        size="sm"
        onClick={onNewTaskClick}
        className="h-8 text-xs gap-1.5 shadow-xs"
      >
        <Plus className="size-3.5" />
        <span>{t("tasks.actions.new_task")}</span>
      </Button>
    </div>
  );
}

