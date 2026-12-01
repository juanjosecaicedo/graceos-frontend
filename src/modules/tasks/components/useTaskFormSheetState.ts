"use client";

import { useState } from "react";
import { TaskResource, TaskStatus, TaskPriority, TaskHealth } from "../types";
import { useTasksMutations } from "../hooks/useTasksMutations";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  churchId: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  taskToEdit?: TaskResource | null;
  defaultStatus?: TaskStatus;
}

export function useTaskFormSheetState({
  churchId,
  open,
  onOpenChange,
  taskToEdit,
  defaultStatus = "backlog",
}: Props) {
  const { t } = useTranslation();
  const { createTask, updateTask, deleteTask } = useTasksMutations();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [taskTagId, setTaskTagId] = useState("none");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [health, setHealth] = useState<TaskHealth>("not_started");
  const [assignedTo, setAssignedTo] = useState("none");
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);
  const [completion, setCompletion] = useState(0);
  const [isTagDialogOpen, setIsTagDialogOpen] = useState(false);

  const [prevKey, setPrevKey] = useState("");
  const currentKey = open ? `${taskToEdit?.id ?? "new"}-${defaultStatus}` : "closed";
  if (currentKey !== prevKey) {
    setPrevKey(currentKey);
    if (open) {
      if (taskToEdit) {
        const a = taskToEdit.attributes;
        setTitle(a.title || ""); setDescription(a.description || ""); setStatus(a.status || "backlog");
        setTaskTagId(a.task_tag_id ? String(a.task_tag_id) : "none");
        setPriority((a.priority as TaskPriority) || "medium"); setHealth((a.health as TaskHealth) || "not_started");
        setAssignedTo(a.assigned_to ? String(a.assigned_to) : "none");
        setDueDate(a.due_date ? new Date(a.due_date + "T00:00:00") : undefined);
        setCompletion(a.completion_percentage || 0);
      } else {
        setTitle(""); setDescription(""); setStatus(defaultStatus); setTaskTagId("none");
        setPriority("medium"); setHealth("not_started"); setAssignedTo("none"); setDueDate(undefined); setCompletion(0);
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const dateStr = dueDate ? dueDate.toISOString().split("T")[0] : null;
    const payload = {
      title: title.trim(), description: description.trim() || null, status,
      task_tag_id: taskTagId === "none" ? null : Number(taskTagId), priority, health,
      assigned_to: assignedTo === "none" ? null : Number(assignedTo), due_date: dateStr, completion_percentage: completion,
    };
    if (taskToEdit) {
      await updateTask.mutateAsync({ id: taskToEdit.id, data: payload });
    } else {
      await createTask.mutateAsync({ church_id: churchId, ...payload });
    }
    onOpenChange(false);
  };

  const handleDelete = async () => {
    if (!taskToEdit || !confirm(t("tasks.feedback.delete_confirm"))) return;
    await deleteTask.mutateAsync(taskToEdit.id);
    onOpenChange(false);
  };

  return {
    state: { title, description, status, taskTagId, priority, health, assignedTo, dueDate, completion, isTagDialogOpen },
    actions: { setTitle, setDescription, setStatus, setTaskTagId, setPriority, setHealth, setAssignedTo, setDueDate, setCompletion, setIsTagDialogOpen, handleSubmit, handleDelete },
    statusFlags: { isSaving: createTask.isPending || updateTask.isPending, isDeleting: deleteTask.isPending },
  };
}

