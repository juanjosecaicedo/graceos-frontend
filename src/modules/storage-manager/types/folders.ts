import {Root as RootFiles} from "@/modules/storage-manager/types/files";

export interface Root {
  data: Folder[]
  total: number
  page: number
  perPage: number
}

interface Folder {
  id: number
  name: string
  parentId: any
  color: string
  createdAt: string
  updatedAt: string
}

export interface FolderTree {
  id: number;
  name: string;
  parentId: number | null;
  color: string | null;
  level: number;
  children: FolderTree[];
}

export interface FolderTreFlat {
  value: string;
  label: string;
  level: number;
  parentId: number | null;
}

export interface FolderWithFIles {
  folders: Root
  files: RootFiles
}