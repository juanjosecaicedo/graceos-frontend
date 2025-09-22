import { BaseApi } from "@/lib/api/baseApi";
import {
  CreateInventoryData,
  InventoryFilters,
  InventoryItem, Member,
  PaginatedInventoryResponse, Statistics,
  UpdateInventoryData
} from "@/types/InventoryItem";
import {ApiError} from "next/dist/server/api-utils";

const baseApiUrl = '/api/inventory'

export class InventoryApiClient extends BaseApi {
  constructor(baseUrl: string = baseApiUrl) {
    super(baseUrl)
  }

  /*async getInventory(filters: InventoryFilters = {}): Promise<PaginatedInventoryResponse> {
    const params = new URLSearchParams()

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== 'all') {
        params.set(key, value.toString())
      }
    })

    const response = await this.request<any>(`?${params.toString()}`)
    return {
      data: response.data || [],
      page: response.page || 1,
      perPage: response.perPage || 10,
      total: response.total || 0,
      totalPages: response.totalPages || 0
    }
  }*/
  async getInventory(filters: InventoryFilters = {}): Promise<PaginatedInventoryResponse> {
    const params = new URLSearchParams()

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== 'all') {
        params.set(key, value.toString())
      }
    })

    const response = await this.request<any>(`?${params.toString()}`)
    return {
      data: response.data || [],
      page: response.page || 1,
      perPage: response.perPage || 10,
      total: response.total || 0,
      totalPages: response.totalPages || 0
    }
  }

  async getInventoryItem(id: string): Promise<InventoryItem> {
    const response = await this.request<{ data: InventoryItem }>(`/${id}`)
    return response.data
  }

  async createInventoryItem(data: CreateInventoryData): Promise<InventoryItem> {
    const response = await this.request<{ data: InventoryItem }>('', {
      method: 'POST',
      body: JSON.stringify(data),
    })
    return response.data
  }

  async updateInventoryItem(id: string, data: Partial<UpdateInventoryData>): Promise<InventoryItem> {
    const response = await this.request<{ data: InventoryItem }>(`/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
    return response.data
  }

  async deleteInventoryItem(id: string): Promise<void> {
    await this.request<void>(`/${id}`, {
      method: 'DELETE',
    })
  }

  async getStatistics(): Promise<Statistics> {
    const response = await this.request<{ data: Statistics }>('/statistics')
    return response.data
  }

  async getMembers(): Promise<Member[]> {
    const response = await this.request<{ data: Member[] }>('/finances/members')
    return response.data || []
  }

  async generateCode(category: string): Promise<string> {
    const response = await this.request<{ code: string }>(`/generate-code?category=${category}`);
    return response.code;
  }


  async exportInventory(format: 'csv' | 'excel', filters?: InventoryFilters): Promise<Blob> {
    const params = new URLSearchParams({format})

    Object.entries(filters || {}).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== 'all') {
        params.set(key, value.toString())
      }
    })

    const response = await this.request(this.baseUrl + '/export?' + params.toString(), {})
    return response.blob()
  }
}

export const inventoryApi = new InventoryApiClient()