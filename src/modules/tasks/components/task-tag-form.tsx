"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Palette, X } from "lucide-react";
import { TaskTagResource } from "../types";
import { useTranslation } from "@/context/i18n-context";
import { TaskTagColorPicker } from "./task-tag-color-picker";

interface TaskTagFormProps {
  editingTag: TaskTagResource | null;
  name: string;
  setName: (v: string) => void;
  color: string;
  setColor: (v: string) => void;
  description: string;
  setDescription: (v: string) => void;
  isSaving: boolean;
  onSave: (e: React.FormEvent) => void;
  onCancel: () => void;
}

export function TaskTagForm({
  editingTag,
  name,
  setName,
  color,
  setColor,
  description,
  setDescription,
  isSaving,
  onSave,
  onCancel,
}: TaskTagFormProps) {
  const { t } = useTranslation();

  return (
    <form onSubmit={onSave} className="space-y-4 rounded-xl border border-border/80 bg-muted/30 p-4 transition-all">
      <div className="flex items-center justify-between pb-2 border-b border-border/40">
        <div className="flex items-center gap-2">
          <Palette className="size-4 text-primary" />
          <span className="text-xs font-semibold text-foreground">
            {editingTag ? t("tasks.tags.edit_title") : t("tasks.tags.new_tag")}
          </span>
        </div>
        <Button type="button" variant="ghost" size="icon" className="size-6 text-muted-foreground hover:text-foreground" onClick={onCancel}>
          <X className="size-3.5" />
        </Button>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="tag-name" className="text-xs font-medium">{t("tasks.tags.name_label")} *</Label>
          <span className="text-[11px] text-muted-foreground tabular-nums">{name.length}/80</span>
        </div>
        <Input id="tag-name" placeholder={t("tasks.tags.name_placeholder")} value={name} onChange={(e) => setName(e.target.value)} maxLength={80} className="h-9 text-sm font-medium bg-background" autoFocus required />
      </div>

      <TaskTagColorPicker color={color} setColor={setColor} name={name} />

      <div className="space-y-1.5">
        <Label htmlFor="tag-desc" className="text-xs font-medium">{t("tasks.tags.description_label")}</Label>
        <Textarea id="tag-desc" placeholder={t("tasks.tags.description_placeholder")} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={255} rows={2} className="text-xs min-h-[56px] resize-none bg-background" />
      </div>

      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="secondary" size="sm" onClick={onCancel} disabled={isSaving}>{t("tasks.tags.cancel")}</Button>
        <Button type="submit" variant="default" size="sm" disabled={isSaving || !name.trim()} className="shadow-xs">
          {isSaving ? <span className="flex items-center gap-1.5"><Loader2 className="size-3.5 animate-spin" /><span>{t("tasks.general.saving")}</span></span> : <span>{t("tasks.tags.save")}</span>}
        </Button>
      </div>
    </form>
  );
}

