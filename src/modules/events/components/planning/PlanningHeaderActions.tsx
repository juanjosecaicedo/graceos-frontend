"use client";

import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  Plus,
  Trash2,
} from "lucide-react";
import { cn } from "cn";

interface Props {
  showHeaderTitle?: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  hasChurch: boolean;
  draftEventsCount: number;
  onNewEvent: () => void;
  onOpenPublish: () => void;
  onOpenClearDrafts: () => void;
}

export function PlanningHeaderActions({
  showHeaderTitle,
  canCreate,
  canEdit,
  canDelete,
  hasChurch,
  draftEventsCount,
  onNewEvent,
  onOpenPublish,
  onOpenClearDrafts,
}: Props) {
  const { t } = useTranslation();

  return (
    <div
      className={cn(
        "flex flex-col md:flex-row md:items-center  gap-4",
        showHeaderTitle ? "justify-between" : "w-full justify-end",
      )}
    >
      {showHeaderTitle && (
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <CalendarIcon className="size-6 text-primary" />
            <span>{t("planning.title")}</span>
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {t("planning.description")}
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        {canCreate && (
          <Button onClick={onNewEvent} className="gap-1.5 shadow-sm">
            <Plus className="size-4" />
            <span>{t("planning.actions.new_event")}</span>
          </Button>
        )}

        {canEdit && hasChurch && draftEventsCount > 0 && (
          <Button
            variant="outline"
            onClick={onOpenPublish}
            className="gap-1.5 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10"
          >
            <CheckCircle2 className="size-4" />
            <span>
              {t("planning.actions.publish_drafts", {
                count: draftEventsCount,
              })}
            </span>
          </Button>
        )}

        {canDelete && hasChurch && draftEventsCount > 0 && (
          <Button
            variant="outline"
            onClick={onOpenClearDrafts}
            className="gap-1.5 text-rose-600 dark:text-rose-400 border-rose-500/30 hover:bg-rose-500/10"
          >
            <Trash2 className="size-4" />
            <span>{t("planning.actions.clear_drafts")}</span>
          </Button>
        )}
      </div>
    </div>
  );
}
