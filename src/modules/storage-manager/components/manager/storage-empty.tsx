"use client";

import { FolderOpen, SearchX, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { useTranslation } from "@/context/i18n-context";
import { useStorage } from "../../context/storage-context";
import { isGlobalView } from "../../types/view";

export function StorageEmpty() {
  const { t } = useTranslation();
  const { view, dialogs, canUpload } = useStorage();
  const searching = isGlobalView(view);
  const Icon = searching ? SearchX : FolderOpen;

  return (
    <Empty className="m-4 border-2 border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon />
        </EmptyMedia>
        <EmptyTitle>{t(searching ? "storage_manager.no_results" : "storage_manager.empty_folder")}</EmptyTitle>
        <EmptyDescription>
          {t(searching ? "storage_manager.no_results_desc" : "storage_manager.empty_folder_desc")}
        </EmptyDescription>
      </EmptyHeader>
      {!searching && canUpload && (
        <EmptyContent>
          <Button onClick={() => dialogs.openUpload()}>
            <Upload /> {t("storage_manager.upload_files")}
          </Button>
        </EmptyContent>
      )}
    </Empty>
  );
}
