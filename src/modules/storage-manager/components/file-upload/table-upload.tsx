"use client";

import { useEffect, useRef, useState } from "react";
import { useFileUpload, type FileWithPreview } from "@/hooks/use-file-upload";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "@/lib/toast";
import { UploadActiveProgress } from "./upload-active-progress";
import { UploadChurchSelector } from "./upload-church-selector";
import { UploadDropzone } from "./upload-dropzone";
import { UploadQueueTable } from "./upload-queue-table";
import { UploadErrorsAlert } from "./upload-errors-alert";
import { useTableUploadState } from "../../hooks/useTableUploadState";

interface TableUploadProps {
  /** Target folder; null uploads to the root. */
  folderId: string | null;
  /** Files dropped on the listing before the dialog opened. */
  initialFiles?: File[];
  maxFiles?: number;
  maxSize?: number;
  className?: string;
  onFilesChange?: (files: FileWithPreview[]) => void;
}

export default function TableUpload({
  folderId,
  initialFiles,
  maxFiles = 10,
  maxSize = 50 * 1024 * 1024,
  className,
  onFilesChange,
}: TableUploadProps) {
  const { t } = useTranslation();
  // The church combobox fills this with the active church on mount
  const [ownerChurchId, setOwnerChurchId] = useState<number | null>(null);
  const uploadState = useTableUploadState(folderId, ownerChurchId ? String(ownerChurchId) : null);

  const [{ isDragging, errors }, uploader] = useFileUpload({
    maxFiles,
    maxSize,
    onFilesChange: (files) => {
      if (!ownerChurchId && files.length > 0) toast.error(t("storage_manager.select_church_warning"));
      uploadState.setUploadFiles(files.map((f) => ({ ...f, progress: 0, status: "queued" as const })));
      onFilesChange?.(files);
    },
  });

  const queuedInitial = useRef(false);
  useEffect(() => {
    if (queuedInitial.current || !initialFiles?.length) return;
    queuedInitial.current = true;
    uploader.addFiles(initialFiles);
  }, [initialFiles, uploader]);

  const dragHandlers = { onDragEnter: uploader.handleDragEnter, onDragLeave: uploader.handleDragLeave, onDragOver: uploader.handleDragOver, onDrop: uploader.handleDrop };

  return (
    <div className={cn("w-full flex flex-col gap-5", className)}>
      <UploadChurchSelector ownerChurchId={ownerChurchId} onSelectChurch={setOwnerChurchId} />
      <UploadActiveProgress activeCount={uploadState.activeCount} averageProgress={uploadState.avgProgress} />
      <UploadDropzone
        isDragging={isDragging}
        maxSize={maxSize}
        maxFiles={maxFiles}
        openFileDialog={uploader.openFileDialog}
        inputProps={uploader.getInputProps()}
        dragHandlers={dragHandlers}
      />
      <UploadQueueTable
        uploadFiles={uploadState.uploadFiles}
        openFileDialog={uploader.openFileDialog}
        clearFiles={uploader.clearFiles}
        onRetry={uploadState.retryUpload}
        onRemove={(id) => { uploadState.removeUploadFile(id); uploader.removeFile(id); }}
      />
      <UploadErrorsAlert errors={errors} />
    </div>
  );
}
