import { CrudApi } from "@/lib/api/CrudApi";
import type { FileCollection } from "@/modules/storage-manager/types/files";

export interface FileUpdateData {
  name?: string;
  folder_id?: number | null;
}

class FilesApi extends CrudApi<unknown, unknown, Record<string, unknown>, unknown, FileUpdateData> {
  constructor() {
    super('/api', '/files');
  }

  async getFiles(params: string): Promise<FileCollection> {
    return this.request(`${this.resourcePath}?${params}`, { method: 'GET' });
  }

  async getFilesPaginated(params: {
    page?: number;
    perPage?: number;
    search?: string;
    folderId?: string;
    extensions?: string[];
  } = {}): Promise<FileCollection> {
    const qs = new URLSearchParams();
    if (params.page) qs.set('page', String(params.page));
    if (params.perPage) qs.set('per_page', String(params.perPage));
    if (params.search) qs.set('search', params.search);
    if (params.folderId) qs.set('folder_id', params.folderId);
    if (params.extensions?.length) qs.set('extensions', params.extensions.join(','));
    return this.getFiles(qs.toString());
  }

  async getVisibility(fileId: number): Promise<number[]> {
    const res = await this.request<{ data: number[] }>(`${this.resourcePath}/${fileId}/visibility`, {
      method: 'GET',
    });
    return res?.data ?? [];
  }

  async setVisibility(fileId: number, churchIds: number[]): Promise<void> {
    await this.request(`${this.resourcePath}/${fileId}/visibility`, {
      method: 'PUT',
      body: JSON.stringify({ churchIds }),
    });
  }

  async upload(formData: FormData): Promise<{ data: { id: number; url: string; name: string; type: string; size: number } }> {
    return await this.request(`${this.resourcePath}`, {
      method: 'POST',
      body: formData,
    });
  }
}

export const filesApi = new FilesApi();
