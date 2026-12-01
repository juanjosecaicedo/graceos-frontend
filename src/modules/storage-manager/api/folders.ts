import { CrudApi } from "@/lib/api/CrudApi";
import type { FolderTreFlat, FolderCollection, FolderResource, BreadcrumbItem } from "@/modules/storage-manager/types/folders";

class Folders extends CrudApi<{ data: FolderResource }, FolderCollection, Record<string, unknown>, unknown, { name: string }> {
  constructor() {
    super('/api', '/folders');
  }

  async getFolderPath(folderId: string): Promise<BreadcrumbItem[]> {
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
