"use client";

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { useStorage } from "../../context/storage-context";
import TableUpload from "../file-upload/table-upload";

/** The existing uploader (dropzone + queue) in a dialog, aimed at the open folder. */
export function UploadDialog() {
  const { t } = useTranslation();
  const { view, path, dialogs } = useStorage();
  const state = dialogs.of("upload");
  const target = path.current?.name ?? t("storage_manager.all_files");

  return (
    <Dialog open={Boolean(state)} onOpenChange={(open) => !open && dialogs.close()}>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t("storage_manager.upload_to", { name: target })}</DialogTitle>
          <DialogDescription>{t("storage_manager.upload_desc")}</DialogDescription>
        </DialogHeader>
        {state && <TableUpload folderId={view.folder_id} initialFiles={state.files} />}
        <DialogFooter>
          <Button onClick={dialogs.close}>{t("storage_manager.done")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
