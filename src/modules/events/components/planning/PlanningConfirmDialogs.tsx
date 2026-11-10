"use client";

import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Props {
  publishDialogOpen: boolean;
  onPublishOpenChange: (open: boolean) => void;
  clearDraftsDialogOpen: boolean;
  onClearDraftsOpenChange: (open: boolean) => void;
  selectedYear: number;
  draftEventsCount: number;
  onPublishConfirm: () => void;
  onClearDraftsConfirm: () => void;
  isPublishPending: boolean;
  isClearDraftsPending: boolean;
}

export function PlanningConfirmDialogs({
  publishDialogOpen,
  onPublishOpenChange,
  clearDraftsDialogOpen,
  onClearDraftsOpenChange,
  selectedYear,
  draftEventsCount,
  onPublishConfirm,
  onClearDraftsConfirm,
  isPublishPending,
  isClearDraftsPending,
}: Props) {
  const { t } = useTranslation();

  return (
    <>
      <Dialog open={publishDialogOpen} onOpenChange={onPublishOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("planning.dialogs.publish_title")}</DialogTitle>
            <DialogDescription>{t("planning.dialogs.publish_desc", { year: selectedYear })}</DialogDescription>
          </DialogHeader>
          <div className="py-2 text-xs font-mono text-muted-foreground">
            {t("planning.dialogs.publish_total")} <strong className="text-foreground">{draftEventsCount}</strong>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => onPublishOpenChange(false)}>
              {t("planning.dialogs.cancel")}
            </Button>
            <Button onClick={onPublishConfirm} disabled={isPublishPending} className="bg-emerald-600 hover:bg-emerald-700 text-white">
              {isPublishPending ? t("planning.dialogs.publish_loading") : t("planning.dialogs.publish_confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={clearDraftsDialogOpen} onOpenChange={onClearDraftsOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-rose-600 dark:text-rose-400">{t("planning.dialogs.clear_title")}</DialogTitle>
            <DialogDescription>{t("planning.dialogs.clear_desc", { count: draftEventsCount, year: selectedYear })}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => onClearDraftsOpenChange(false)}>
              {t("planning.dialogs.cancel")}
            </Button>
            <Button variant="destructive" onClick={onClearDraftsConfirm} disabled={isClearDraftsPending}>
              {isClearDraftsPending ? t("planning.dialogs.clear_loading") : t("planning.dialogs.clear_confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
