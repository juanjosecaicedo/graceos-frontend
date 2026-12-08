"use client";

import { FolderPlus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { useStorage } from "../../context/storage-context";

/** Page-header actions: upload is the primary one. */
export function StorageActions() {
  const { t } = useTranslation();
  const { dialogs, canUpload, canCreateFolder } = useStorage();

  return (
    <div className="flex flex-wrap gap-2">
      {canCreateFolder && (
        <Button variant="outline" onClick={dialogs.openNewFolder}>
          <FolderPlus /> {t("storage_manager.new_folder")}
        </Button>
      )}
      {canUpload && (
        <Button onClick={() => dialogs.openUpload()}>
          <Upload /> {t("storage_manager.upload_files")}
        </Button>
      )}
    </div>
  );
}
