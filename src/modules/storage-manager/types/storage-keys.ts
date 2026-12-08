import type { StorageView } from "./view";

export const storageKeys = {
  all: ["storage"] as const,
  folders: (view: StorageView) => ["storage", "folders", view] as const,
  files: (view: StorageView) => ["storage", "files", view] as const,
  path: (folderId: string | null) => ["storage", "path", folderId] as const,
  visibility: (fileId: string) => ["storage", "visibility", fileId] as const,
  /** Shared with the folder selectors outside this module. */
  tree: () => ["folder-tree"] as const,
};
