import { CrudApi } from "@/lib/api/CrudApi";
import type { FileCollection } from "@/modules/storage-manager/types/files";

class FilesApi extends CrudApi<unknown, unknown, Record<string, unknown>, unknown, unknown> {
  constructor() {
    super('/api', '/files');
  }

  async getFiles(params: string): Promise<FileCollection> {
    return this.request(`${this.resourcePath}?${params}`, { method: 'GET' });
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
