import { BaseRepository } from '@/repositories/baseRepository';
import { PaginatedResponse, SortOptions } from '@/lib/searchCriteriaBuilder';
import { NextRequest } from "next/server";
import { AuthService, AuthUser } from "@/services/authService";

export interface ServiceContext {
  request?: NextRequest;
  userId?: number;
}

export abstract class BaseService<TRepository extends BaseRepository<any, any, any>, TInsert, TSelect> {
  protected repository: TRepository;

  constructor(repository: TRepository) {
    this.repository = repository;
  }

  // ---- META CONVENIENCE METHODS (optional) ----
  public hasMeta(): boolean {
    return this.repository.hasMeta?.() ?? false;
  }

  public async listMeta(ownerId: number, opts?: { visibleOnly?: boolean }) {
    if (!this.repository.hasMeta || !this.repository.hasMeta()) throw new Error('Meta not configured for this service/repository');
    return this.repository.listMeta(ownerId, opts);
  }

  public async getMetaValue<T = any>(ownerId: number, name: string, defaultValue?: T) {
    if (!this.repository.hasMeta || !this.repository.hasMeta()) throw new Error('Meta not configured for this service/repository');
    return this.repository.getMetaValue<T>(ownerId, name, defaultValue);
  }

  public async setMeta(ownerId: number, name: string, value: any, visible?: any) {
    if (!this.repository.hasMeta || !this.repository.hasMeta()) throw new Error('Meta not configured for this service/repository');
    return this.repository.setMeta(ownerId, name, value, visible);
  }

  public async setMetas(ownerId: number, metas: Array<{ name: string; value: any; visible?: any }>, opts?: { mode?: 'merge' | 'replace' }) {
    if (!this.repository.hasMeta || !this.repository.hasMeta()) throw new Error('Meta not configured for this service/repository');
    return this.repository.setMetas(ownerId, metas, opts);
  }

  public async deleteMeta(ownerId: number, name?: string) {
    if (!this.repository.hasMeta || !this.repository.hasMeta()) throw new Error('Meta not configured for this service/repository');
    return this.repository.deleteMeta(ownerId, name);
  }

  public async findOwnerIdsByMeta(name: string, value: any, opts?: { visibleOnly?: boolean }): Promise<number[]> {
    if (!this.repository.hasMeta || !this.repository.hasMeta()) throw new Error('Meta not configured for this service/repository');
    return this.repository.findOwnerIdsByMeta(name, value, opts);
  }

  public async findByMeta(name: string, value: any, opts?: { visibleOnly?: boolean }): Promise<TSelect[]> {
    if (!this.repository.hasMeta || !this.repository.hasMeta()) throw new Error('Meta not configured for this service/repository');
    return this.repository.findByMeta(name, value, opts);
  }

  /**
   * Get paginated list with filters and sorting
   */
  async index(
    page: number,
    perPage: number,
    filters: Record<string, any> = {},
    sortOptions?: SortOptions
  ): Promise<PaginatedResponse<TSelect>> {
    // Sanitize search filter if it exists to handle URL encoding and spaces
    if (filters.search) {
      try {
        filters.search = decodeURIComponent(filters.search.replace(/\+/g, ' '));
      } catch (e) {
        // Fallback to original if decoding fails
        console.warn('Failed to decode search filter:', e);
      }
    }

    return await this.repository.getAll(
      page,
      perPage,
      filters,
      this.getFilterConfig(),
      sortOptions,
      this.getSortConfig(),
      this.getDefaultSort()
    );
  }

  /**
   * Create a new record
   */
  async store(data: TInsert, ctx?: ServiceContext): Promise<TInsert & { id: number }> {
    // Allow for pre-processing in child classes
    const processedData = await this.beforeCreate(data, ctx);
    const result = await this.repository.create(processedData);
    return await this.afterCreate(result, ctx);
  }

  /**
   * Get a record by ID
   */
  async show(id: number): Promise<TSelect[]> {
    return await this.repository.getById(id);
  }

  /**
   * Update a record by ID
   */
  async update(id: number, data: Partial<TInsert>, ctx?: ServiceContext): Promise<any> {
    // Allow for pre-processing in child classes
    const processedData = await this.beforeUpdate(id, data, ctx);
    let result = await this.repository.update(id, processedData);
    if (Array.isArray(result)) result = result[0];
    return await this.afterUpdate(id, result, ctx);
  }

  /**
   * Delete a record by ID
   */
  async destroy(id: number, ctx?: ServiceContext): Promise<any> {
    // Allow for pre-validation in child classes
    await this.beforeDelete(id, ctx);
    const result = await this.repository.delete(id);
    await this.afterDelete(id, result, ctx);
    return result;
  }

  /**
   * Find records by a specific field
   */
  async findBy(field: any, value: any, limit = 1): Promise<TSelect[]> {
    return await this.repository.findBy(field, value, limit);
  }

  /**
   * Check if a record exists
   */
  async exists(id: number): Promise<boolean> {
    return await this.repository.exists(id);
  }

  /**
   * Get total count
   */
  async count(): Promise<number> {
    return await this.repository.count();
  }

  // Abstract methods that child classes must implement
  protected abstract getFilterConfig(): Record<string, { field: any; type: 'search' | 'exact' | 'in' | 'notIn' | 'isNull' | 'isNotNull' }>;

  protected abstract getSortConfig(): Record<string, any>;

  protected abstract getDefaultSort(): { field: any; direction: 'asc' | 'desc' };

  // --- HOOKS (BEFORE) ---
  // Hook methods that child classes can override
  protected async beforeCreate(data: TInsert, ctx?: ServiceContext): Promise<TInsert> {
    return data;
  }

  protected async beforeUpdate(id: number, data: Partial<TInsert>, ctx?: ServiceContext): Promise<Partial<TInsert>> {
    return data;
  }

  protected async beforeDelete(id: number, ctx?: ServiceContext): Promise<void> {
    // Default implementation does nothing
  }

  // --- HOOKS (AFTER) ---
  // New hook methods that child classes can override for post-processing
  protected async afterCreate(result: TInsert & { id: number }, ctx?: ServiceContext): Promise<TInsert & { id: number }> {
    // Default implementation returns the result without changes
    return result;
  }

  protected async afterUpdate(id: number, result: any, ctx?: ServiceContext): Promise<any> {
    // Default implementation does nothing
    return result;
  }

  protected async afterDelete(id: number, result: any, ctx?: ServiceContext): Promise<any> {
    // Default implementation does nothing
    return result;
  }

  /**
   * Authenticates a user based on the provided token.
   * The token is extracted from cookies, authorization headers, or x-auth-token headers in the request.
   * The token is then verified, and the corresponding user is returned.
   * Throws an error if no token is found or if verification fails.
   *
   * @param {NextRequest} request The HTTP request object containing the possible token sources.
   * @return {Promise<AuthUser>} Returns a promise that resolves to the authenticated user object.
   * @throws {Error} Throws an "Unauthorized" error if no token is found or if the token verification fails.
   */
  public async auth(request: NextRequest): Promise<AuthUser> {
    const cookieToken = request.cookies.get("auth-token")?.value
    const headerToken = request.headers.get("authorization")?.replace("Bearer ", "")
    const xAuthToken = request.headers.get("x-auth-token")

    const token = cookieToken || headerToken || xAuthToken
    if (!token) {
      throw new Error("Unauthorized")
    }

    const user = await AuthService.verifyToken(token)

    if (!user) {
      throw new Error("Unauthorized")
    }
    return user
  }

  /**
   * Returns filters scoped by church based on authenticated user.
   * - If user.isGlobal is false, ensures filters include churchId = user.churchId
   * - Returns both the scoped filters and the authenticated user for convenience
   */
  public async withChurchScope(request: NextRequest, filters: Record<string, any> = {}) {
    const user: any = await this.auth(request)
    const scoped: Record<string, any> = { ...filters }

    if (!user.isGlobal) {
      const allowed: number[] = Array.isArray(user.churchIds)
        ? user.churchIds
        : (user.churchId ? [user.churchId] : [])

      const requested = scoped.churchIds
      if (requested !== undefined && requested !== null && requested !== '') {
        const requestedIds: number[] = Array.isArray(requested)
          ? requested.map((v: any) => Number(v)).filter((v: any) => !Number.isNaN(v))
          : [Number(requested)].filter((v) => !Number.isNaN(v))

        scoped.churchIds = requestedIds.filter((id) => allowed.includes(id))
      } else {
        scoped.churchIds = allowed
      }
    }

    return { filters: scoped, user }
  }

  public async getChurchIds(request: NextRequest, data?: Record<string, any>): Promise<number[] | undefined> {
    const user: any = await this.auth(request)

    let churchIds: number[] | undefined = undefined;
    if (!user.isGlobal && user.churchIds) {
      churchIds = user.churchIds
    }

    if (data?.churchId) {
      churchIds = [Number(data.churchId)]
    }
    return churchIds
  }
}
