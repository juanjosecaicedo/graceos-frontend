"use client";

import React from "react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { TaskResource, TaskStatus } from "../types";
import { useTaskTags } from "../hooks/useTasks";
import { useUsers } from "@/modules/users/hooks/useUsersQueries";
import { TaskTagDialog } from "./task-tag-dialog";
import { useTranslation } from "@/context/i18n-context";
import { TaskFormBasicFields } from "./task-form-basic-fields";
import { TaskFormMetadataFields } from "./task-form-metadata-fields";
import { TaskFormAssignmentFields } from "./task-form-assignment-fields";
import { TaskFormFooter } from "./task-form-footer";
import { useTaskFormSheetState } from "./useTaskFormSheetState";

interface TaskFormSheetProps {
  churchId: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  taskToEdit?: TaskResource | null;
  defaultStatus?: TaskStatus;
}

export function TaskFormSheet(props: TaskFormSheetProps) {
  const { churchId, open, onOpenChange, taskToEdit } = props;
  const { t } = useTranslation();
  const { data: tagsResponse } = useTaskTags({ church_id: churchId });
  const { data: usersResponse } = useUsers({ per_page: 100, is_active: "1" });
  const { state, actions, statusFlags } = useTaskFormSheetState(props);

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto p-0 flex flex-col">
          <form onSubmit={actions.handleSubmit} className="flex flex-col flex-1">
            <SheetHeader className="p-6 border-b border-border/60 pb-4">
              <SheetTitle className="text-xl font-semibold">{taskToEdit ? t("tasks.form.edit_title") : t("tasks.form.create_title")}</SheetTitle>
              <SheetDescription className="text-xs text-muted-foreground">{taskToEdit ? t("tasks.form.edit_subtitle") : t("tasks.form.create_subtitle")}</SheetDescription>
            </SheetHeader>
            <div className="flex-1 p-6 space-y-5">
              <TaskFormBasicFields title={state.title} setTitle={actions.setTitle} description={state.description} setDescription={actions.setDescription} />
              <TaskFormMetadataFields status={state.status} setStatus={actions.setStatus} taskTagId={state.taskTagId} setTaskTagId={actions.setTaskTagId} priority={state.priority} setPriority={actions.setPriority} health={state.health} setHealth={actions.setHealth} tags={tagsResponse?.data || []} onOpenTagDialog={() => actions.setIsTagDialogOpen(true)} />
              <TaskFormAssignmentFields assignedTo={state.assignedTo} setAssignedTo={actions.setAssignedTo} dueDate={state.dueDate} setDueDate={actions.setDueDate} completion={state.completion} setCompletion={actions.setCompletion} users={usersResponse?.data || []} />
            </div>
            <TaskFormFooter isEditing={!!taskToEdit} isSaving={statusFlags.isSaving} isDeleting={statusFlags.isDeleting} canSubmit={!!state.title.trim()} onDelete={actions.handleDelete} onCancel={() => onOpenChange(false)} />
          </form>
        </SheetContent>
      </Sheet>
      <TaskTagDialog churchId={churchId} open={state.isTagDialogOpen} onOpenChange={actions.setIsTagDialogOpen} onSelectTag={(id) => actions.setTaskTagId(String(id))} />
    </>
  );
}
