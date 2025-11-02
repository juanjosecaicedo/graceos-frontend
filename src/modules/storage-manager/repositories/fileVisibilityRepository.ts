import { NewFile, files } from "@/modules/storage-manager/db-schema/files";
import { BaseRepository } from "@/repositories/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class FileVisibilityRepositoryClass extends BaseRepository<typeof files, NewFile, any> {
  constructor() {
    super(files, files.id);
  }

  /**
   * Find storageManager by name
   */
  async findByName(name: string) {
    return super.findBy(files.name, name, 1);
  }

  /**
   * Get all files with specific filter configuration and dynamic sorting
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

export const fileVisibilityRepositoryClass = new FileVisibilityRepositoryClass();
