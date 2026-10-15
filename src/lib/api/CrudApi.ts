import { BaseApi } from "@/lib/api/baseApi";

/**
 * Abstract class that provides CRUD operations for a resource.
 * Designed to be extended for specific APIs.
 *
 * @template TItem The type of the individual resource.
 * @template TList The type of the list of resources.
 * @template TFilters The type of the filters used when listing resources.
 * @template TCreateData The type of the data used to create a new resource.
 * @template TUpdateData The type of the data used to update an existing resource.
 */
export abstract class CrudApi<
  TItem,
  TList,
  TFilters extends Record<string, unknown>,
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
   * @param filters Optional filters to apply to the query
   * @returns A promise that resolves to a list of resources
   */
  async index(filters: TFilters): Promise<TList> {
    const params = this.createQueryStringFromFilters(filters)
    const queryString = params ? `?${params}` : ''
    // Removed the extra slash before the query string to ensure cleaner URLs
    return await this.request<TList>(`${this.resourcePath}${queryString}`, {
      method: 'GET',
    })
  }

  /**
   * Get a single resource by ID
   * @param id The ID of the resource to retrieve
   * @returns A promise that resolves to the requested resource
   */
  async get(id: string | number): Promise<TItem> {
    return await this.request<TItem>(`${this.resourcePath}/${id}`, {
      method: 'GET',
    })
  }

  /**
   * Create a new resource
   * @param data The data used to create the new resource
   * @returns A promise that resolves to the newly created resource
   */
  async create(data: TCreateData): Promise<TItem> {
    return await this.request<TItem>(this.resourcePath, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  /**
   * Update an existing resource
   * @param id The ID of the resource to update
   * @param data The data used to update the resource
   * @returns A promise that resolves to the updated resource
   */
  async update(id: string | number, data: Partial<TUpdateData>): Promise<TItem> {
    return await this.request<TItem>(`${this.resourcePath}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  /**
   * Update part of an existing resource
   * @param id The ID of the resource to update
   * @param data The partial data used to update the resource
   * @returns A promise that resolves to the updated resource
   */
  async patch(id: string | number, data: Partial<TUpdateData>): Promise<TItem> {
    return await this.request<TItem>(`${this.resourcePath}/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
  }

  /**
   * Delete a resource by ID
   * @param id The ID of the resource to delete
   * @returns A promise that resolves when the deletion is complete
   */
  async delete(id: string | number): Promise<void> {
    return await this.request<void>(`${this.resourcePath}/${id}`, {
      method: 'DELETE',
    })
  }
}