"use client";

import { Button } from "@/components/ui/button";
import { SheetFooter } from "@/components/ui/sheet";
import { useTranslation } from "@/context/i18n-context";
import { Loader2 } from "lucide-react";

interface MaintenanceSheetFooterProps {
  isEditing: boolean;
  isSubmitting: boolean;
  isValid: boolean;
  onClose: () => void;
}

export function MaintenanceSheetFooter({
  isEditing,
  isSubmitting,
  isValid,
  onClose,
}: MaintenanceSheetFooterProps) {
  const { t } = useTranslation();

  return (
    <SheetFooter className="px-6 py-4 border-t bg-background flex flex-row justify-end gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onClose}
        disabled={isSubmitting}
        className="text-xs"
      >
        {t("inventories.actions.cancel")}
      </Button>

      <Button
        type="submit"
        form="inventory-maintenance-form"
        variant="default"
        size="sm"
        disabled={isSubmitting || !isValid}
        className="text-xs gap-1.5"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            {t("inventories.actions.saving")}
          </>
        ) : isEditing ? (
          t("inventories.maintenance_sheet.actions.update")
        ) : (
          t("inventories.maintenance_sheet.actions.create")
        )}
      </Button>
    </SheetFooter>
  );
}

