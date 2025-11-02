import {NewFileVisibility, fileVisibilities} from "@/modules/storage-manager/db-schema/fileVisibilities";
import {FolderRepository} from "@/modules/storage-manager/repositories/folderRepository";
import {BaseService} from "@/services/baseService";

class FileVisibilityServiceClass extends BaseService<typeof FolderRepository, NewFileVisibility, any> {
  constructor() {
    super(FolderRepository);
  }

  /**
   * Get storageManager by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {}
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      createdAt: fileVisibilities.createdAt,
      updatedAt: fileVisibilities.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return {field: fileVisibilities.createdAt, direction: 'desc' as const};
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewFileVisibility): Promise<NewFileVisibility> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewFileVisibility>): Promise<Partial<NewFileVisibility>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const FileVisibilityService = new FileVisibilityServiceClass();
