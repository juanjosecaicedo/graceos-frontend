import { BaseApi } from "@/lib/api/baseApi"
import { ImportEntity, ImportResult } from "../types"

class ImportsApi extends BaseApi {
  constructor() {
    super('/api/')
  }

  async getEntities(): Promise<ImportEntity[]> {
    return this.request<ImportEntity[]>('imports/entities')
  }

  async importEntities(entity: string, file: File): Promise<ImportResult> {
    const formData = new FormData()
    formData.append('file', file)

    return this.request<ImportResult>(`imports/entities/${entity}`, {
      method: 'POST',
      body: formData,
      headers: { 'Content-Type': '' },
    })
  }
}

export const importsApi = new ImportsApi()
