"use client";

import {
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useTranslation } from "@/context/i18n-context";
import { Wrench } from "lucide-react";

interface MaintenanceSheetHeaderProps {
  isEditing: boolean;
  inventoryName: string;
}

export function MaintenanceSheetHeader({
  isEditing,
  inventoryName,
}: MaintenanceSheetHeaderProps) {
  const { t } = useTranslation();

  return (
    <SheetHeader className="px-6 py-5 border-b">
      <div className="flex items-center gap-2">
        <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
          <Wrench className="size-4" aria-hidden="true" />
        </div>
        <div>
          <SheetTitle className="text-base font-semibold">
            {isEditing
              ? t("inventories.maintenance_sheet.edit_title")
              : t("inventories.maintenance_sheet.create_title")}
          </SheetTitle>
          <SheetDescription className="text-xs text-muted-foreground">
            {t("inventories.maintenance_sheet.asset_label")}:{" "}
            <span className="font-medium text-foreground">
              {inventoryName}
            </span>
          </SheetDescription>
        </div>
      </div>
    </SheetHeader>
  );
}

