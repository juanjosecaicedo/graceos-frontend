"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/context/i18n-context";
import { Paperclip, Upload, X } from "lucide-react";

interface MaintenanceEvidenceUploaderProps {
  file: File | null;
  onFileSelect: (file: File | null) => void;
}

export function MaintenanceEvidenceUploader({
  file,
  onFileSelect,
}: MaintenanceEvidenceUploaderProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-1.5">
      <Label htmlFor="maint-evidence-file" className="text-xs font-medium">
        {t("inventories.maintenance_sheet.expense.evidence_label")}
      </Label>
      <div className="border border-dashed rounded-lg p-3 text-center bg-background">
        {file ? (
          <div className="flex items-center justify-between bg-muted/50 p-2 rounded text-xs">
            <div className="flex items-center gap-2 truncate">
              <Paperclip
                className="size-3.5 text-primary shrink-0"
                aria-hidden="true"
              />
              <span className="truncate font-medium">{file.name}</span>
              <span className="text-[10px] text-muted-foreground shrink-0">
                ({(file.size / 1024).toFixed(0)} KB)
              </span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-6 text-muted-foreground hover:text-destructive"
              onClick={() => onFileSelect(null)}
              aria-label={t(
                "inventories.maintenance_sheet.expense.remove_file",
              )}
            >
              <X className="size-3.5" aria-hidden="true" />
            </Button>
          </div>
        ) : (
          <label
            htmlFor="maint-evidence-file"
            className="cursor-pointer block rounded-md focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2"
          >
            <Upload
              className="size-5 mx-auto text-muted-foreground/60 mb-1"
              aria-hidden="true"
            />
            <span className="text-xs font-medium text-primary hover:underline">
              {t("inventories.maintenance_sheet.expense.select_file")}
            </span>
            <p className="text-[10px] text-muted-foreground mt-0.5">
              {t("inventories.maintenance_sheet.expense.file_hint")}
            </p>
            <input
              id="maint-evidence-file"
              type="file"
              accept=".pdf,image/*"
              className="sr-only"
              onChange={(e) => {
                if (e.target.files?.[0]) onFileSelect(e.target.files[0]);
              }}
            />
          </label>
        )}
      </div>
    </div>
  );
}

