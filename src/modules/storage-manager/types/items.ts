export type FileKind = "image" | "video" | "audio" | "document" | "other";

export interface FolderItem {
  type: "folder";
  key: string;
  id: string;
  name: string;
  color: string | null;
  parent_id: number | null;
  size: number;
  items_count: number | null;
  updated_at: string;
}

export interface FileItem {
  type: "file";
  key: string;
  id: string;
  name: string;
  size: number;
  updated_at: string;
  file_type: string;
  url: string;
  folder_id: number | null;
  folder_name: string | null;
  owner_church_id: number;
  owner_church_name: string | null;
}

export type StorageItem = FolderItem | FileItem;
