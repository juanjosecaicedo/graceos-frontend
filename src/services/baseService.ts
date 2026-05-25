import { BaseRepository } from '@/repositories/baseRepository';
import { PaginatedResponse, SortOptions } from '@/lib/searchCriteriaBuilder';
import { NextRequest } from "next/server";
import { AuthUser } from "@/services/authService";
import { auth } from "@/auth";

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
    sortOptions?: SortOptions,
    ctx?: ServiceContext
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

    let finalFilters = filters;
    if (ctx?.request) {
      const { filters: scopedFilters } = await this.withChurchScope(ctx.request, filters);
      finalFilters = scopedFilters;
    }

    const filterConfig = this.getFilterConfig();
    const churchIdField = (this.repository as any).getChurchIdField?.();
    if (churchIdField && !filterConfig.churchIds) {
      // @ts-ignore
      filterConfig.churchIds = { field: churchIdField, type: 'in' };
    }

    return await this.repository.getAll(
      page,
      perPage,
      finalFilters,
      filterConfig,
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
    let processedData = await this.beforeCreate(data, ctx);

    // Automatically inject churchId if available in context and missing in data
    if (ctx?.request && (processedData as any).churchId === undefined) {
      const churchIds = await this.getChurchIds(ctx.request);
      if (churchIds && churchIds.length === 1) {
        (processedData as any).churchId = churchIds[0];
      }
    }

    const result = await this.repository.create(processedData);
    const finalResult = await this.afterCreate(result, ctx);

    // Automatic audit log
    if (ctx?.request) {
      try {
        const { AuditLogService } = await import('@/services/auditLogService');
        await AuditLogService.record(ctx.request, {
          action: 'CREATE',
          entity: this.getEntityName(),
          entityId: String((finalResult as any).id ?? (result as any).id),
          description: `${this.getEntityName()} creado: ${(finalResult as any).id ?? (result as any).id}`,
          metadata: { payload: finalResult },
          success: true,
          userId: ctx.userId,
        } as any);
      } catch (e) {
        console.error('Audit log (CREATE) failed:', e);
      }
    }

    return finalResult;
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
    const finalResult = await this.afterUpdate(id, result, ctx);

    // Automatic audit log
    if (ctx?.request) {
      try {
        const { AuditLogService } = await import('@/services/auditLogService');
        await AuditLogService.record(ctx.request, {
          action: 'UPDATE',
          entity: this.getEntityName(),
          entityId: String(id),
          description: `${this.getEntityName()} actualizado: ${id}`,
          metadata: { payload: finalResult },
          success: true,
          userId: ctx.userId,
        } as any);
      } catch (e) {
        console.error('Audit log (UPDATE) failed:', e);
      }
    }

    return finalResult;
  }

  /**
   * Delete a record by ID
   */
  async destroy(id: number, ctx?: ServiceContext): Promise<any> {
    // Allow for pre-validation in child classes
    await this.beforeDelete(id, ctx);
    const result = await this.repository.delete(id);
    const finalResult = await this.afterDelete(id, result, ctx);

    // Automatic audit log
    if (ctx?.request) {
      try {
        const { AuditLogService } = await import('@/services/auditLogService');
        await AuditLogService.record(ctx.request, {
          action: 'DELETE',
          entity: this.getEntityName(),
          entityId: String(id),
          description: `${this.getEntityName()} eliminado: ${id}`,
          metadata: { result },
          success: true,
          userId: ctx.userId,
        } as any);
      } catch (e) {
        console.error('Audit log (DELETE) failed:', e);
      }
    }

    return finalResult;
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

  /**
   * Returns a human-readable entity name used in audit logs.
   * Override in subclasses to provide a more descriptive name.
   */
  protected getEntityName(): string {
    return this.constructor.name.replace(/ServiceClass$/, '').replace(/Service$/, '');
  }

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
  /**
   * Authenticates a user based on the provided token.
   */
  public static async auth(_request: NextRequest): Promise<AuthUser> {
    const session = await auth()
    if (!session?.user) {
      throw new Error("Unauthorized")
    }
    const { user } = session
    return {
      id: user.user_id,
      email: user.email ?? "",
      firstName: user.first_name,
      lastName: user.last_name,
      status: user.status,
      roleId: user.role_id,
      color: user.color,
      requestNewPassword: user.request_new_password,
      isGlobal: user.is_global,
      churchIds: user.church_ids ?? [],
      phone: user.phone,
      role: {
        id: user.role.id,
        name: user.role.name,
        color: user.role.color,
        permissions: user.permissions ?? [],
      },
    }
  }

  /**
   * Returns filters scoped by church based on authenticated user.
   */
  public static async withChurchScope(request: NextRequest, filters: Record<string, any> = {}) {
    const user: any = await BaseService.auth(request)
    const scoped: Record<string, any> = { ...filters }

    // If churchId or churchIds are in the URL, prioritize them but validate
    const { searchParams } = new URL(request.url);
    const urlChurchId = searchParams.get('churchId');
    const urlChurchIds = searchParams.get('churchIds');

    if (!scoped.churchIds && urlChurchIds) scoped.churchIds = urlChurchIds.split(',').map(Number);
    if (!scoped.churchIds && scoped.churchId) scoped.churchIds = [Number(scoped.churchId)];
    if (!scoped.churchIds && urlChurchId) scoped.churchIds = [Number(urlChurchId)];

    if (!user.isGlobal) {
      const allowed: number[] = Array.isArray(user.churchIds)
        ? user.churchIds
        : (user.churchId ? [user.churchId] : [])

      if (scoped.churchIds) {
        const requestedIds = Array.isArray(scoped.churchIds) ? scoped.churchIds : [Number(scoped.churchIds)];
        scoped.churchIds = requestedIds.filter((id: any) => allowed.includes(Number(id)));
        
        if (scoped.churchIds.length === 0 && requestedIds.length > 0) {
          scoped.churchIds = [-1]; 
        }
      } else {
        scoped.churchIds = allowed
      }
    } else if (scoped.churchIds) {
      scoped.churchIds = Array.isArray(scoped.churchIds) ? scoped.churchIds : [Number(scoped.churchIds)];
    }

    return { filters: scoped, user }
  }

  /**
   * Securely retrieves allowed church IDs for the current request context.
   */
  public static async getChurchIds(request: NextRequest, data?: Record<string, any>): Promise<number[] | undefined> {
    const { filters } = await BaseService.withChurchScope(request, data || {});
    return filters.churchIds;
  }

  // Instance wrappers for backward compatibility if needed, though most things are using index/store
  public async auth(request: NextRequest) { return BaseService.auth(request); }
  public async withChurchScope(request: NextRequest, filters: Record<string, any> = {}) { return BaseService.withChurchScope(request, filters); }
  public async getChurchIds(request: NextRequest, data?: Record<string, any>) { return BaseService.getChurchIds(request, data); }
}
