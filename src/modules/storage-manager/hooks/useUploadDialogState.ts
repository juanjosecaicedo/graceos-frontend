import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { filesApi } from "../api/files";
import { type PreviewFile } from "../components/file-preview-dialog";

export function useUploadDialogState() {
  const queryClient = useQueryClient();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [privacyFileId, setPrivacyFileId] = useState<number | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<PreviewFile | null>(null);

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    await filesApi.delete(Number(deletingId));
    setConfirmOpen(false);
    setDeletingId(null);
    setIsDeleting(false);
    await queryClient.invalidateQueries({ queryKey: ["folder-details"] });
  };

  return {
    confirmOpen,
    setConfirmOpen,
    deletingId,
    setDeletingId,
    isDeleting,
    privacyOpen,
    setPrivacyOpen,
    privacyFileId,
    setPrivacyFileId,
    previewOpen,
    setPreviewOpen,
    previewFile,
    setPreviewFile,
    handleDelete,
  };
}

