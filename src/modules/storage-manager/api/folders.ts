import { CrudApi } from "@/lib/api/CrudApi";
import type {
  FolderTreFlat,
  FolderCollection,
  FolderResource,
  FolderPathCollection,
} from "@/modules/storage-manager/types/folders";

export interface FolderSaveData {
  name?: string;
  color?: string;
  parent_id?: number | null;
}

class Folders extends CrudApi<{ data: FolderResource }, FolderCollection, Record<string, unknown>, FolderSaveData, FolderSaveData> {
  constructor() {
    super('/api', '/folders');
  }

  async getFolderPath(folderId: string): Promise<FolderPathCollection> {
    return this.request(`${this.resourcePath}/${folderId}/path`, { method: 'GET' });
  }

  async getFolderContents(params: string): Promise<FolderCollection> {
    return this.request(`${this.resourcePath}?${params}`, { method: 'GET' });
  }

  async getFolderTree(): Promise<{ data: FolderTreFlat[] }> {
    return this.request('/folders/tree', { method: 'GET' });
  }
}

export const foldersApi = new Folders();
