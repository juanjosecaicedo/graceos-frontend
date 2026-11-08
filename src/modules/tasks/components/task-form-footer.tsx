"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { SheetFooter } from "@/components/ui/sheet";
import { Loader2, Trash2 } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

interface TaskFormFooterProps {
  isEditing: boolean;
  isSaving: boolean;
  isDeleting: boolean;
  canSubmit: boolean;
  onDelete: () => void;
  onCancel: () => void;
}

export function TaskFormFooter({
  isEditing,
  isSaving,
  isDeleting,
  canSubmit,
  onDelete,
  onCancel,
}: TaskFormFooterProps) {
  const { t } = useTranslation();

  return (
    <SheetFooter className="p-4 sm:p-5 border-t border-border/60 flex flex-row items-center justify-between gap-3 bg-muted/10 mt-auto">
      <div>
        {isEditing && (
          <Button
            type="button"
            variant="destructive"
            size="sm"
            className="gap-1.5"
            onClick={onDelete}
            disabled={isSaving || isDeleting}
          >
            {isDeleting ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
            <span>{t("tasks.actions.delete")}</span>
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={onCancel} disabled={isSaving || isDeleting}>
          {t("tasks.actions.cancel")}
        </Button>
        <Button type="submit" variant="default" size="sm" disabled={isSaving || !canSubmit || isDeleting}>
          {isSaving ? (
            <span className="flex items-center gap-1.5">
              <Loader2 className="size-3.5 animate-spin" />
              <span>{t("tasks.general.saving")}</span>
            </span>
          ) : (
            <span>{isEditing ? t("tasks.actions.update") : t("tasks.actions.create")}</span>
          )}
        </Button>
      </div>
    </SheetFooter>
  );
}

