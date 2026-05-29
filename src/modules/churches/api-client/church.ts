import { CrudApi } from "@/lib/api/CrudApi";
import { ChurchResource, ChurchesCollection, ChurchesFromField, ChurchMetasResponse, Filters, CreateData, UpdateData } from "../types";

class Church extends CrudApi<{ data: ChurchResource }, ChurchesCollection, Filters, CreateData, UpdateData> {
  constructor() {
    super('/api/', 'churches')
  }

  async getChurchesFromField(): Promise<ChurchesFromField> {
    return this.request(`${this.resourcePath}/field`)
  }

  async getPublicChurches(): Promise<ChurchesFromField> {
    return this.request(`public/churches`)
  }

  async getMetas(id: number | string): Promise<ChurchMetasResponse> {
    return this.request<ChurchMetasResponse>(`${this.resourcePath}/${id}/meta`)
  }

  async saveMetas(id: number | string, metas: Record<string, string>): Promise<ChurchMetasResponse> {
    return this.request<ChurchMetasResponse>(`${this.resourcePath}/${id}/meta`, {
      method: 'POST',
      body: JSON.stringify({ metas }),
    })
  }
}

export const ChurchApi = new Church()
