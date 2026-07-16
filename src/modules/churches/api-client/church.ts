import { CrudApi } from "@/lib/api/CrudApi";
import { ChurchResource, ChurchesCollection, ChurchesFromField, ChurchesFromFieldPaginated, ChurchMetasResponse, ChurchResponsiblesFilters, ChurchResponsiblesResponse, Filters, CreateData, UpdateData } from "../types";

class Church extends CrudApi<{ data: ChurchResource }, ChurchesCollection, Filters, CreateData, UpdateData> {
  constructor() {
    super('/api/', 'churches')
  }

  async getChurchesFromField(): Promise<ChurchesFromField> {
    return this.request(`${this.resourcePath}/field`)
  }

  async getChurchesFromFieldPaginated(params: { page?: number; perPage?: number; search?: string, type?: string | undefined } = {}): Promise<ChurchesFromFieldPaginated> {
    const qs = new URLSearchParams()
    if (params.page) qs.set('page', String(params.page))
    if (params.perPage) qs.set('per_page', String(params.perPage))
    if (params.search) qs.set('search', params.search)
    if (params.type && params.type !== 'all') qs.set('type', params.type)
    const query = qs.toString()
    return this.request(`${this.resourcePath}/field${query ? `?${query}` : ''}`)
  }

  async getPublicChurches(): Promise<ChurchesFromField> {
    return this.request(`public/churches`)
  }

  async getPublicChurchesPaginated(params: { page?: number; perPage?: number; search?: string } = {}): Promise<ChurchesFromFieldPaginated> {
    const qs = new URLSearchParams()
    if (params.page) qs.set('page', String(params.page))
    if (params.perPage) qs.set('per_page', String(params.perPage))
    if (params.search) qs.set('search', params.search)
    const query = qs.toString()
    return this.request(`public/churches${query ? `?${query}` : ''}`)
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

  async getResponsibles(filters: ChurchResponsiblesFilters = {}): Promise<ChurchResponsiblesResponse> {
    const qs = new URLSearchParams()
    if (filters.perPage) qs.set('perPage', String(filters.perPage))
    if (filters.page) qs.set('page', String(filters.page))
    if (filters.type && filters.type !== 'all') qs.set('type', filters.type)
    if (filters.status && filters.status !== 'all') qs.set('status', filters.status)
    const query = qs.toString()
    return this.request<ChurchResponsiblesResponse>(`${this.resourcePath}/responsibles${query ? `?${query}` : ''}`)
  }
}

export const ChurchApi = new Church()
