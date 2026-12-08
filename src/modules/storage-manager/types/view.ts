import type { FileKind } from "./items";

export type StorageSort = "name" | "updated_at" | "size";
export type StorageLayout = "list" | "grid";

export interface StorageView {
  folder_id: string | null;
  search: string;
  type: FileKind | null;
  sort: StorageSort;
  layout: StorageLayout;
}

/** Search and type filters look across every folder instead of the open one. */
export const isGlobalView = (view: StorageView) => Boolean(view.search || view.type);
