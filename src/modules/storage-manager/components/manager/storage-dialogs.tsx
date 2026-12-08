"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useStorage } from "../../context/storage-context";
import { storageKeys } from "../../types/storage-keys";
import { FilePrivacyDialog } from "../file-upload/file-privacy-dialog";
import { UploadDialog } from "./upload-dialog";
import { CreateFolderDialog } from "./create-folder-dialog";
import { RenameDialog } from "./rename-dialog";
import { MoveDialog } from "./move-dialog";
import { DeleteDialog } from "./delete-dialog";
import { FileViewer } from "./file-viewer";

export function StorageDialogs() {
  const queryClient = useQueryClient();
  const { dialogs } = useStorage();
  const access = dialogs.of("access");

  return (
    <>
      <UploadDialog />
      <CreateFolderDialog />
      <RenameDialog />
      <MoveDialog />
      <DeleteDialog />
      <FileViewer />
      <FilePrivacyDialog
        open={Boolean(access)}
        fileId={access ? Number(access.fileId) : null}
        onOpenChange={(open) => !open && dialogs.close()}
        onSaved={() => queryClient.invalidateQueries({ queryKey: storageKeys.all })}
      />
    </>
  );
}
