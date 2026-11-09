import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { foldersApi } from "../api/folders";
import { filesApi } from "../api/files";
import { Item } from "../types/items";
import { PreviewFile } from "../components/file-preview-dialog";

export function useFileListActions(folderId?: string) {
  const queryClient = useQueryClient();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState<Item | null>(null);
  const [renaming, setRenaming] = useState(false);
  const [previewFile, setPreviewFile] = useState<PreviewFile | null>(null);

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["folder-contents", folderId] }),
      queryClient.invalidateQueries({ queryKey: ["folder-files", folderId] }),
    ]);
  };

  const submitRename = async (newName: string) => {
    if (!renameTarget) return;
    setRenaming(true);
    try {
      const trimmed = newName.trim();
      if (!trimmed || trimmed === renameTarget.name) {
        setRenameOpen(false);
        setRenameTarget(null);
        return;
      }
      if (renameTarget.type === "folder") {
        await foldersApi.update(renameTarget.id, { name: trimmed });
      } else {
        await filesApi.update(renameTarget.id, { name: trimmed });
      }
      await refresh();
      setRenameOpen(false);
      setRenameTarget(null);
    } finally {
      setRenaming(false);
    }
  };

  const confirmDelete = async () => {
    if (!selectedItem) return;
    setDeleting(true);
    try {
      if (selectedItem.type === "folder") {
        await foldersApi.delete(selectedItem.id);
      } else {
        await filesApi.delete(selectedItem.id);
      }
      setConfirmOpen(false);
      setSelectedItem(null);
      await refresh();
    } finally {
      setDeleting(false);
    }
  };

  return {
    confirmOpen,
    setConfirmOpen,
    selectedItem,
    setSelectedItem,
    deleting,
    renameOpen,
    setRenameOpen,
    renameTarget,
    setRenameTarget,
    renaming,
    previewFile,
    setPreviewFile,
    submitRename,
    confirmDelete,
  };
}

