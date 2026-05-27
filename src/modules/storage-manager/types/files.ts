export interface FileAttributes {
  name: string;
  original_name: string;
  file_type: string;
  file_extension: string;
  size: number;
  path: string;
  url: string;
  folder_id: number;
  owner_church_id: number;
  created_at: string;
  updated_at: string;
}

export interface FileResource {
  id: string;
  type: string;
  attributes: FileAttributes;
}
