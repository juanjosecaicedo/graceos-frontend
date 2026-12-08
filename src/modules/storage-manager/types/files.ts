export interface FileAttributes {
  name: string;
  original_name: string;
  file_type: string;
  file_extension: string;
  size: number;
  path: string;
  url: string;
  folder_id: number | null;
  owner_church_id: number;
  folder_name?: string | null;
  owner_church_name?: string | null;
  created_at: string;
  updated_at: string;
}

export interface FileResource {
  id: string;
  type: string;
  attributes: FileAttributes;
}

export interface FileCollection {
  data: FileResource[];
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
