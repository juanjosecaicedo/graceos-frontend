import type { FileResource } from "../types/files";
import type { FolderResource } from "../types/folders";
import type { FileItem, FolderItem } from "../types/items";

export const toFolderItem = (folder: FolderResource): FolderItem => ({
  type: "folder",
  key: `folder-${folder.id}`,
  id: folder.id,
  name: folder.attributes.name,
  color: folder.attributes.color,
  parent_id: folder.attributes.parent_id,
  size: folder.attributes.size,
  items_count: folder.attributes.items_count ?? null,
  updated_at: folder.attributes.updated_at,
});

export const toFileItem = (file: FileResource): FileItem => ({
  type: "file",
  key: `file-${file.id}`,
  id: file.id,
  name: file.attributes.name,
  size: file.attributes.size,
  updated_at: file.attributes.updated_at,
  file_type: file.attributes.file_type,
  url: file.attributes.url,
  folder_id: file.attributes.folder_id,
  folder_name: file.attributes.folder_name ?? null,
  owner_church_id: file.attributes.owner_church_id,
  owner_church_name: file.attributes.owner_church_name ?? null,
});
