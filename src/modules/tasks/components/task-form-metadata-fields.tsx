"use client";

import React from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Flag } from "lucide-react";
import { TaskStatus, TaskPriority, TaskHealth, TaskTagResource } from "../types";
import { useTranslation } from "@/context/i18n-context";

interface TaskFormMetadataFieldsProps {
  status: TaskStatus;
  setStatus: (v: TaskStatus) => void;
  taskTagId: string;
  setTaskTagId: (v: string) => void;
  priority: TaskPriority;
  setPriority: (v: TaskPriority) => void;
  health: TaskHealth;
  setHealth: (v: TaskHealth) => void;
  tags: TaskTagResource[];
  onOpenTagDialog: () => void;
}

export function TaskFormMetadataFields({
  status, setStatus, taskTagId, setTaskTagId, priority, setPriority, health, setHealth, tags, onOpenTagDialog,
}: TaskFormMetadataFieldsProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium">{t("tasks.form.status")}</Label>
          <Select value={status} onValueChange={(v) => setStatus(v as TaskStatus)}>
            <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="backlog">{t("tasks.status.backlog")}</SelectItem>
              <SelectItem value="todo">{t("tasks.status.todo")}</SelectItem>
              <SelectItem value="in_progress">{t("tasks.status.in_progress")}</SelectItem>
              <SelectItem value="in_review">{t("tasks.status.in_review")}</SelectItem>
              <SelectItem value="done">{t("tasks.status.done")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-medium">{t("tasks.form.tag")}</Label>
            <button type="button" onClick={onOpenTagDialog} className="text-[11px] text-primary hover:underline font-medium">
              + {t("tasks.tags.create_btn")}
            </button>
          </div>
          <Select value={taskTagId} onValueChange={setTaskTagId}>
            <SelectTrigger className="h-9 text-xs"><SelectValue placeholder={t("tasks.general.no_category")} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none"><span className="text-muted-foreground italic">{t("tasks.general.no_category")}</span></SelectItem>
              {tags.map((tag) => (
                <SelectItem key={tag.id} value={String(tag.id)}>
                  <span className="flex items-center gap-2"><span className="size-2 rounded-full shrink-0" style={{ backgroundColor: tag.attributes.color }} /><span>{tag.attributes.name}</span></span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium">{t("tasks.form.priority")}</Label>
          <Select value={priority} onValueChange={(v) => setPriority(v as TaskPriority)}>
            <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="low"><span className="flex items-center gap-2"><Flag className="size-3.5 text-zinc-400" />{t("tasks.priority.low")}</span></SelectItem>
              <SelectItem value="medium"><span className="flex items-center gap-2"><Flag className="size-3.5 text-blue-500" />{t("tasks.priority.medium")}</span></SelectItem>
              <SelectItem value="high"><span className="flex items-center gap-2"><Flag className="size-3.5 text-amber-500" />{t("tasks.priority.high")}</span></SelectItem>
              <SelectItem value="urgent"><span className="flex items-center gap-2"><Flag className="size-3.5 text-rose-500" />{t("tasks.priority.urgent")}</span></SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">{t("tasks.form.health")}</Label>
          <Select value={health} onValueChange={(v) => setHealth(v as TaskHealth)}>
            <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="not_started">{t("tasks.health.not_started")}</SelectItem>
              <SelectItem value="on_track">{t("tasks.health.on_track")}</SelectItem>
              <SelectItem value="at_risk">{t("tasks.health.at_risk")}</SelectItem>
              <SelectItem value="blocked">{t("tasks.health.blocked")}</SelectItem>
              <SelectItem value="waiting">{t("tasks.health.waiting")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
