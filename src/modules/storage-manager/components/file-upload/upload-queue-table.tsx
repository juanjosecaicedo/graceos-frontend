"use client";

import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { CloudUpload, Trash2 } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { FileUploadItem } from "../../types/upload";
import { UploadQueueRow } from "./upload-queue-row";

interface Props {
  uploadFiles: FileUploadItem[];
  openFileDialog: () => void;
  clearFiles: () => void;
  onRetry: (id: string) => void;
  onRemove: (id: string) => void;
}

export function UploadQueueTable({
  uploadFiles,
  openFileDialog,
  clearFiles,
  onRetry,
  onRemove,
}: Props) {
  const { t } = useTranslation();
  if (uploadFiles.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold tracking-tight text-foreground">
          {t("storage_manager.upload_files")} ({uploadFiles.length})
        </h3>
        <div className="flex gap-2">
          <Button onClick={openFileDialog} variant="outline" size="sm">
            <CloudUpload className="size-4 mr-1.5" />
            {t("storage_manager.upload_files")}
          </Button>
          <Button onClick={clearFiles} variant="outline" size="sm">
            <Trash2 className="size-4 mr-1.5" />
            {t("storage_manager.cancel")}
          </Button>
        </div>
      </div>

      <div className="rounded-xl border bg-card overflow-hidden shadow-xs">
        <Table>
          <TableHeader>
            <TableRow className="text-xs uppercase tracking-wider bg-muted/40">
              <TableHead className="h-9 font-semibold">{t("storage_manager.name_col")}</TableHead>
              <TableHead className="h-9 font-semibold">{t("storage_manager.types.file")}</TableHead>
              <TableHead className="h-9 font-semibold">{t("storage_manager.size_col")}</TableHead>
              <TableHead className="h-9 font-semibold">{t("storage_manager.status")}</TableHead>
              <TableHead className="h-9 w-[100px] text-end font-semibold">{t("storage_manager.actions_col")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {uploadFiles.map((fileItem) => (
              <UploadQueueRow key={fileItem.id} item={fileItem} onRetry={onRetry} onRemove={onRemove} />
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

