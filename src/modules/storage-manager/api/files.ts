import { CrudApi } from "@/lib/api/CrudApi";

class FilesApi extends CrudApi<any, any, any, any, any> {
  constructor() {
    super('/api', '/files');
  }

  async getVisibility(fileId: number): Promise<number[]> {
    const res = await this.request<{ data: number[] }>(`${this.resourcePath}/${fileId}/visibility`, {
      method: 'GET',
    });
    return (res as any)?.data ?? [];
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
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  }
}

export const filesApi = new FilesApi();
