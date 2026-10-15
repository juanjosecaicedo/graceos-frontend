import { BaseApi } from "@/lib/api/baseApi"
import { BackupCreateResponse, BackupFilters, BackupsCollection } from "@/modules/backups/types"

class BackupsApi extends BaseApi {
  constructor() {
    super('/api/')
  }

  async index(filters: BackupFilters): Promise<BackupsCollection> {
    const queryString = this.createQueryStringFromFilters(filters)
    return await this.request<BackupsCollection>(`backups${queryString ? `?${queryString}` : ''}`, {
      method: 'GET',
    })
  }

  async create(): Promise<BackupCreateResponse> {
    return await this.request<BackupCreateResponse>('backups', {
      method: 'POST',
    })
  }

  async delete(id: number | string): Promise<void> {
    return await this.request<void>(`backups/${id}`, {
      method: 'DELETE',
    })
  }

  getDownloadUrl(id: number | string): string {
    return `/api/backups/${id}/download`
  }
}

export const backupsApi = new BackupsApi()
