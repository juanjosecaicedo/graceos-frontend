import {BaseApi} from "@/lib/api/baseApi";

export abstract class CrudApi<
  TItem,
  TList,
  TFilters extends Record<string, any>,
  TCreateData,
  TUpdateData
> extends BaseApi {
  protected resourcePath: string

  constructor(baseUrl: string, resourcePath: string) {
    super(baseUrl)
    this.resourcePath = resourcePath
  }

  /**
   * List all resources with optional filters
   */
  async index(filters: TFilters): Promise<TList> {
    const params = this.createQueryStringFromFilters(filters)
    const queryString = params ? `?${params}` : ''
    return await this.request<TList>(`${this.resourcePath}/${queryString}`, {
      method: 'GET',
    })
  }

  /**
   * Get a single resource by ID
   */
  async get(id: string | number): Promise<TItem> {
    return await this.request<TItem>(`${this.resourcePath}/${id}`, {
      method: 'GET',
    })
  }

  /**
   * Create a new resource
   */
  async create(data: TCreateData): Promise<TItem> {
    return await this.request<TItem>(this.resourcePath, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  /**
   * Update an existing resource
   */
  async update(id: string | number, data: Partial<TUpdateData>): Promise<TItem> {
    return await this.request<TItem>(`${this.resourcePath}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  /**
   * Update part of an existing resource
   */
  async patch(id: string | number, data: Partial<TUpdateData>): Promise<TItem> {
    return await this.request<TItem>(`${this.resourcePath}/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
  }

  /**
   * Delete a resource by ID
   */
  async delete(id: string | number): Promise<void> {
    return await this.request<void>(`${this.resourcePath}/${id}`, {
      method: 'DELETE',
    })
  }
}