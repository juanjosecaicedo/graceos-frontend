import { BaseRepository } from './baseRepository';
import { PaginatedResponse, SortOptions } from './searchCriteriaBuilder';

export abstract class BaseService<TRepository extends BaseRepository<any, any, any>, TInsert, TSelect> {
  protected repository: TRepository;

  constructor(repository: TRepository) {
    this.repository = repository;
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
  async store(data: TInsert): Promise<TInsert & { id: number }> {
    // Allow for pre-processing in child classes
    const processedData = await this.beforeCreate(data);
    return await this.repository.create(processedData);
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
  async update(id: number, data: Partial<TInsert>): Promise<any> {
    // Allow for pre-processing in child classes
    const processedData = await this.beforeUpdate(id, data);
    return await this.repository.update(id, processedData);
  }

  /**
   * Delete a record by ID
   */
  async destroy(id: number): Promise<any> {
    // Allow for pre-validation in child classes
    await this.beforeDelete(id);
    return await this.repository.delete(id);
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
  protected abstract getFilterConfig(): Record<string, { field: any; type: 'search' | 'exact' }>;
  protected abstract getSortConfig(): Record<string, any>;
  protected abstract getDefaultSort(): { field: any; direction: 'asc' | 'desc' };

  // Hook methods that child classes can override
  protected async beforeCreate(data: TInsert): Promise<TInsert> {
    return data;
  }

  protected async beforeUpdate(id: number, data: Partial<TInsert>): Promise<Partial<TInsert>> {
    return data;
  }

  protected async beforeDelete(id: number): Promise<void> {
    // Default implementation does nothing
  }
}
