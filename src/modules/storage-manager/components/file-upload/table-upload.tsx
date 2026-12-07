"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useFileUpload, type FileWithPreview } from "@/hooks/use-file-upload";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { useChurchesFromField } from "@/modules/churches/hooks/useChurchesQueries";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "@/lib/toast";
import { UploadActiveProgress } from "./upload-active-progress";
import { useOptionalChurchScope } from "@/modules/church-scope/context";
import { UploadChurchSelector } from "./upload-church-selector";
import { UploadDropzone } from "./upload-dropzone";
import { UploadExistingTable } from "./upload-existing-table";
import { UploadQueueTable } from "./upload-queue-table";
import { UploadDialogs } from "./upload-dialogs";
import { UploadErrorsAlert } from "./upload-errors-alert";
import { useTableUploadState } from "../../hooks/useTableUploadState";
import { useUploadDialogState } from "../../hooks/useUploadDialogState";
import { useFolderExistingFiles } from "../../hooks/useFolderExistingFiles";

interface TableUploadProps {
  folderId?: string;
  maxFiles?: number;
  maxSize?: number;
  className?: string;
  onFilesChange?: (files: FileWithPreview[]) => void;
}

export default function TableUpload({
  folderId,
  maxFiles = 10,
  maxSize = 50 * 1024 * 1024,
  className,
  onFilesChange,
}: TableUploadProps) {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const effectiveFolderId = folderId ?? (searchParams?.get("id") || undefined);
  const { t } = useTranslation();
  const activeChurchId = useOptionalChurchScope()?.churchId;
  const [selectedChurchId, setOwnerChurchId] = useState<string | null>(null);
  const ownerChurchId = selectedChurchId ?? (activeChurchId ? String(activeChurchId) : null);
  const { data: dataChurches } = useChurchesFromField();
  const churches = useMemo(() => dataChurches?.data || [], [dataChurches]);
  const { existingFiles } = useFolderExistingFiles(effectiveFolderId);
  const uploadState = useTableUploadState(effectiveFolderId, ownerChurchId);

  const [{ isDragging, errors }, uploader] = useFileUpload({
    maxFiles,
    maxSize,
    onFilesChange: (files) => {
      if (!ownerChurchId && files.length > 0) toast.error(t("storage_manager.select_church_warning"));
      uploadState.setUploadFiles(files.map((f) => ({ ...f, progress: 0, status: "queued" as const })));
      onFilesChange?.(files);
    },
  });

  const dialog = useUploadDialogState();
  const dragHandlers = { onDragEnter: uploader.handleDragEnter, onDragLeave: uploader.handleDragLeave, onDragOver: uploader.handleDragOver, onDrop: uploader.handleDrop };

  return (
    <div className={cn("w-full flex flex-col gap-6", className)}>
      <UploadActiveProgress activeCount={uploadState.activeCount} averageProgress={uploadState.avgProgress} />
      <UploadChurchSelector churches={churches} ownerChurchId={ownerChurchId} onSelectChurch={setOwnerChurchId} />
      <UploadDropzone
        isDragging={isDragging}
        effectiveFolderId={effectiveFolderId}
        maxSize={maxSize}
        maxFiles={maxFiles}
        openFileDialog={uploader.openFileDialog}
        inputProps={uploader.getInputProps({ disabled: !effectiveFolderId })}
        dragHandlers={dragHandlers}
      />
      <UploadExistingTable
        files={existingFiles}
        onPreview={(f) => { dialog.setPreviewFile(f); dialog.setPreviewOpen(true); }}
        onPrivacy={(id) => { dialog.setPrivacyFileId(id); dialog.setPrivacyOpen(true); }}
        onDelete={(id) => { dialog.setDeletingId(id); dialog.setConfirmOpen(true); }}
      />
      <UploadQueueTable
        uploadFiles={uploadState.uploadFiles}
        openFileDialog={uploader.openFileDialog}
        clearFiles={uploader.clearFiles}
        onRetry={uploadState.retryUpload}
        onRemove={(id) => { uploadState.removeUploadFile(id); uploader.removeFile(id); }}
      />
      <UploadErrorsAlert errors={errors} />
      <UploadDialogs
        dialog={dialog}
        onPrivacySaved={() => queryClient.invalidateQueries({ queryKey: ["folder-details"] })}
      />
    </div>
  );
}
