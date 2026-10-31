"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, ExternalLink, FileText } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

interface InventoryEvidenceModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  evidenceUrl: string | null;
  fileName: string | null;
  title: string;
}

export function InventoryEvidenceModal({
  open,
  onOpenChange,
  evidenceUrl,
  fileName,
  title,
}: InventoryEvidenceModalProps) {
  const { t } = useTranslation();

  if (!evidenceUrl) return null;

  const isPdf =
    fileName?.toLowerCase().endsWith(".pdf") ||
    evidenceUrl.toLowerCase().includes(".pdf");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col p-6">
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-2 border-b">
          <div>
            <DialogTitle className="text-base font-semibold flex items-center gap-2">
              <FileText className="size-4 text-primary" aria-hidden="true" />
              {t("inventories.evidence_modal.title")}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-0.5">
              {title} {fileName ? `• ${fileName}` : ""}
            </DialogDescription>
          </div>
          <div className="flex items-center gap-2 mr-6">
            <Button
              variant="outline"
              size="sm"
              className="h-8 gap-1.5 text-xs"
              asChild
            >
              <a
                href={evidenceUrl}
                target="_blank"
                rel="noopener noreferrer"
                download
              >
                <Download className="size-3.5" aria-hidden="true" />
                {t("inventories.evidence_modal.download")}
              </a>
            </Button>
            <Button
              variant="default"
              size="sm"
              className="h-8 gap-1.5 text-xs"
              asChild
            >
              <a href={evidenceUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="size-3.5" aria-hidden="true" />
                {t("inventories.evidence_modal.open_in_tab")}
              </a>
            </Button>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-auto min-h-[400px] flex items-center justify-center bg-muted/30 rounded-lg p-2 mt-4">
          {isPdf ? (
            <iframe
              src={evidenceUrl}
              className="w-full h-[550px] rounded border"
              title={t("inventories.evidence_modal.preview_title")}
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={evidenceUrl}
              alt={t("inventories.evidence_modal.image_alt", { title })}
              className="max-h-[550px] max-w-full object-contain rounded shadow-sm"
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
