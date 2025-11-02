import { NewFolder, folders } from "@/modules/storage-manager/db-schema/folders";
import { BaseRepository } from "@/repositories/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class FolderRepositoryClass extends BaseRepository<typeof folders, NewFolder, any> {
  constructor() {
    super(folders, folders.id);
  }

  /**
   * Find storageManager by name
   */
  async findByName(name: string) {
    return super.findBy(folders.name, name, 1);
  }

  /**
   * Get all folders with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1,
    perPage = 10,
    filters: { search?: string, type?: string } = {},
    filterConfig: Record<string, { field: any; type: 'search' | 'exact'| 'in' }> = {},
    sortOptions?: SortOptions,
    sortConfig?: Record<string, any>,
    defaultSort?: { field: any; direction: 'asc' | 'desc' }
  ) {
    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const FolderRepository = new FolderRepositoryClass();
