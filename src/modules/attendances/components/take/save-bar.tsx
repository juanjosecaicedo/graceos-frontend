"use client";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";

export function SaveBar({ present, changes, isSaving, onSave }: {
  present: number;
  changes: number;
  isSaving: boolean;
  onSave: () => void;
}) {
  const { t } = useTranslation();
  const status = changes === 0
    ? t("attendances.take.saved")
    : changes === 1 ? t("attendances.take.unsaved_one") : t("attendances.take.unsaved_many", { count: changes });

  return (
    <div className="sticky bottom-0 z-10 -mx-4 mt-auto -mb-4 flex items-center gap-4 border-t bg-card px-4 py-3">
      <div className="flex-1" aria-live="polite">
        <p className="text-xl leading-tight font-bold tabular-nums">
          {present === 1 ? t("attendances.take.present_one") : t("attendances.take.present_many", { count: present })}
        </p>
        <p className="text-muted-foreground">{status}</p>
      </div>
      <Button className="h-12 px-6 font-semibold" disabled={changes === 0 || isSaving} onClick={onSave}>
        {isSaving && <Spinner />}{t("attendances.take.save")}
      </Button>
    </div>
  );
}
