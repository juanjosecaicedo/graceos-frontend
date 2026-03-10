import {NewChurch, churches, NewMember} from "@/drizzle/schema";
import {ChurchRepository} from "@/modules/churches/repositories/churchRepository";
import {BaseService, ServiceContext} from "@/services/baseService";
import {PaginatedResponse, SortOptions} from "@/lib/searchCriteriaBuilder";

class ChurchServiceClass extends BaseService<typeof ChurchRepository, NewChurch, any> {

  constructor() {
    super(ChurchRepository);
  }

  protected getEntityName(): string {
    return "Iglesias";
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
}

export const ChurchService = new ChurchServiceClass();
