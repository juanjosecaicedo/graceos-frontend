import type { FileResource } from "@/modules/storage-manager/types/files";

export interface FolderAttributes {
  name: string;
  color: string | null;
  parent_id: number | null;
  size: number;
  items_count: number | null;
  files?: FileResource[];
  children?: FolderResource[];
  created_at: string;
  updated_at: string;
}

export interface FolderResource {
  id: string;
  type: string;
  attributes: FolderAttributes;
}

export interface FolderCollection {
  data: FolderResource[];
  links: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
  meta: {
    current_page: number;
    from: number;
    last_page: number;
    per_page: number;
    to: number;
    total: number;
    path: string;
  };
}

export interface FolderTreeCollection {
  data: FolderResource[];
}

export interface FolderTreFlat {
  value: string;
  label: string;
  level: number;
  parent_id: number | null;
  color?: string | null;
}

export interface FolderPathCollection {
  data: FolderResource[];
}
