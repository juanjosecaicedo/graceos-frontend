import { useState } from "react";
import type { StorageItem } from "../types/items";

type Dialog =
  | { kind: "upload"; files?: File[] }
  | { kind: "folder" }
  | { kind: "rename"; item: StorageItem }
  | { kind: "move"; items: StorageItem[] }
  | { kind: "delete"; items: StorageItem[] }
  | { kind: "access"; fileId: string }
  | { kind: "preview"; fileKey: string };

/** One dialog at a time; each opener carries the items it acts on. */
export function useStorageDialogs() {
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const close = () => setDialog(null);
  const of = <K extends Dialog["kind"]>(kind: K) =>
    dialog?.kind === kind ? (dialog as Extract<Dialog, { kind: K }>) : null;

  return {
    of,
    close,
    openUpload: (files?: File[]) => setDialog({ kind: "upload", files }),
    openNewFolder: () => setDialog({ kind: "folder" }),
    openRename: (item: StorageItem) => setDialog({ kind: "rename", item }),
    openMove: (items: StorageItem[]) => setDialog({ kind: "move", items }),
    openDelete: (items: StorageItem[]) => setDialog({ kind: "delete", items }),
    openAccess: (fileId: string) => setDialog({ kind: "access", fileId }),
    openPreview: (fileKey: string) => setDialog({ kind: "preview", fileKey }),
  };
}
