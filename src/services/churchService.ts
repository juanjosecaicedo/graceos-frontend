import {NewChurch, churches} from "@/drizzle/schema";
import {ChurchRepository} from "@/repositories/churchRepository";
import {BaseService} from "@/lib/baseService";
import {PaginatedResponse, SortOptions} from "@/lib/searchCriteriaBuilder";

class ChurchServiceClass extends BaseService<typeof ChurchRepository, NewChurch, any> {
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
}

export const ChurchService = new ChurchServiceClass();
