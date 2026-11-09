"use client";

import { AlertConfirm } from "@/components/alert-confirm";
import { FilePrivacyDialog } from "./file-privacy-dialog";
import { FilePreviewDialog } from "../file-preview-dialog";
import { useTranslation } from "@/context/i18n-context";
import { useUploadDialogState } from "../../hooks/useUploadDialogState";

interface Props {
  dialog: ReturnType<typeof useUploadDialogState>;
  onPrivacySaved: () => void;
}

export function UploadDialogs({ dialog, onPrivacySaved }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <AlertConfirm
        open={dialog.confirmOpen}
        onCancel={() => !dialog.isDeleting && dialog.setConfirmOpen(false)}
        onConfirm={dialog.handleDelete}
        title={t("storage_manager.delete_file_title")}
        message={t("storage_manager.delete_confirm", { name: "" })}
        confirmText={dialog.isDeleting ? t("storage_manager.deleting") : t("storage_manager.delete")}
        cancelText={t("storage_manager.cancel")}
      />
      <FilePrivacyDialog
        open={dialog.privacyOpen}
        fileId={dialog.privacyFileId}
        onOpenChange={(o) => {
          dialog.setPrivacyOpen(o);
          if (!o) dialog.setPrivacyFileId(null);
        }}
        onSaved={onPrivacySaved}
      />
      <FilePreviewDialog
        open={dialog.previewOpen}
        file={dialog.previewFile}
        onOpenChange={(o) => {
          dialog.setPreviewOpen(o);
          if (!o) dialog.setPreviewFile(null);
        }}
      />
    </>
  );
}
