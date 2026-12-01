export type FolderItem = {
  type: "folder";
  id: string;
  name: string;
  updated_at: string;
  size: number;
  color: string | null;
  file_type?: undefined;
  url?: undefined;
};

export type FileItem = {
  type: "file";
  id: string;
  name: string;
  updated_at: string;
  size: number;
  color: null;
  file_type: string;
  url: string;
};

export type Item = FolderItem | FileItem;

