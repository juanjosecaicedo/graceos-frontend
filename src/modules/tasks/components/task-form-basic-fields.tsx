"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";

interface TaskFormBasicFieldsProps {
  title: string;
  setTitle: (val: string) => void;
  description: string;
  setDescription: (val: string) => void;
}

export function TaskFormBasicFields({
  title,
  setTitle,
  description,
  setDescription,
}: TaskFormBasicFieldsProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="task-title" className="text-xs font-medium">
            {t("tasks.form.title")} *
          </Label>
          <span className="text-[11px] text-muted-foreground tabular-nums">
            {title.length}/80
          </span>
        </div>
        <Input
          id="task-title"
          placeholder={t("tasks.form.title_placeholder")}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={80}
          className="text-sm font-medium"
          required
          autoFocus
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="task-description" className="text-xs font-medium">
            {t("tasks.form.description")}
          </Label>
          <span className="text-[11px] text-muted-foreground tabular-nums">
            {description.length}/280
          </span>
        </div>
        <Textarea
          id="task-description"
          placeholder={t("tasks.form.description_placeholder")}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={280}
          rows={3}
          className="text-sm resize-none"
        />
      </div>
    </div>
  );
}

