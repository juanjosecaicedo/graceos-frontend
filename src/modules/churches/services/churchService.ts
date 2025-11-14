import {NewChurch, churches, NewMember} from "@/drizzle/schema";
import {ChurchRepository} from "@/modules/churches/repositories/churchRepository";
import {BaseService, ServiceContext} from "@/services/baseService";
import {PaginatedResponse, SortOptions} from "@/lib/searchCriteriaBuilder";
import {AuditLogService} from "@/services/auditLogService";

class ChurchServiceClass extends BaseService<typeof ChurchRepository, NewChurch, any> {

  private ENTITY = "Iglesias"

  constructor() {
    super(ChurchRepository);
  }

  /**
   * Get church by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: {field: churches.name, type: 'search' as const},
      type: {field: churches.type, type: 'exact' as const},
      status: {field: churches.status, type: 'exact' as const},
      churchId: {field: churches.id, type: 'exact' as const},
      churchIds: {field: churches.id, type: 'in' as const},
      parentChurchId: {field: churches.parentChurchId, type: 'exact' as const},
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: churches.name,
      createdAt: churches.createdAt,
      updatedAt: churches.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return {field: churches.createdAt, direction: 'desc' as const};
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewChurch): Promise<NewChurch> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewChurch>): Promise<Partial<NewChurch>> {
    // Add any pre-processing logic here
    return data;
  }

  public async getStatistics() {
    const totalChurches = await this.repository.getTotalChurches();
    const activeChurches = await this.repository.getActiveChurches();
    const totalCells = await this.repository.getTotalCells();
    const activeCells = await this.repository.getActiveCells();
    const totalMembers = await this.repository.getTotalMembers();
    const inDevelopment = await this.repository.getInDevelopment();

    return {
      totalChurches,
      activeChurches,
      totalCells,
      activeCells,
      totalMembers,
      inDevelopment
    }
  }

  public async getAllResponsibles(
    page: number,
    perPage: number,
    filters?: Record<string, any>,
    sortOptions?: SortOptions | undefined): Promise<PaginatedResponse<any>> {
    return await this.repository.getAllResponsibles(page, perPage, filters, sortOptions);
  }

  async fieldData(
    page: number,
    perPage: number,
    filters?: Record<string, any>,
    sortOptions?: SortOptions | undefined): Promise<PaginatedResponse<any>> {

    return  this.repository.field(
      page,
      perPage,
      filters,
      this.getFilterConfig(),
      sortOptions,
      this.getSortConfig(),
      this.getDefaultSort()
    );
  }

  protected async afterCreate(data: any, ctx?: ServiceContext): Promise<NewChurch & { id: number }> {
    // Audit log via event
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "CREATE",
          entity: this.ENTITY,
          entityId: String(data.id),
          description: `Iglesia creada: ${data.firstName ?? data.id}`,
          metadata: {payload: data},
          success: true,
          userId: ctx.userId,
        } as any)
      } catch (e) {
        console.error("Audit log (afterCreate) failed:", e)
      }
    }
    return data;
  }

  protected async afterUpdate(data: any, ctx?: ServiceContext): Promise<NewChurch & { id: number }> {
    // Audit log via event
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "UPDATE",
          entity: this.ENTITY,
          entityId: String(data.id),
          description: `Iglesia actualizada: ${data.firstName ?? data.id}`,
          metadata: {payload: data},
        })
      } catch (e) {
        console.error("Audit log (afterUpdate) failed:", e)
      }
    }
    return data;
  }

  protected async afterDelete(id: number, result: any, ctx?: ServiceContext): Promise<any> {
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "DELETE",
          entity: this.ENTITY,
          entityId: String(id),
          description: `Iglesia eliminada: ${id}`,
          metadata: {result},
          success: true,
          userId: ctx.userId,
        } as any)
      } catch (e) {
        console.error("Audit log (afterDelete) failed:", e)
      }
    }
    return result
  }
}

export const ChurchService = new ChurchServiceClass();
