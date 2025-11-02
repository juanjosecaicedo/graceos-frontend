import { NewFile, files } from "@/modules/storage-manager/db-schema/files";
import { FolderRepository } from "@/modules/storage-manager/repositories/folderRepository";
import { BaseService } from "@/services/baseService";

class FileServiceClass extends BaseService<typeof FolderRepository, NewFile, any> {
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
    return {
      search: { field: files.name, type: 'search' as const },
      type: { field: files.name, type: 'exact' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: files.name,
      createdAt: files.createdAt,
      updatedAt: files.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: files.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewFile): Promise<NewFile> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewFile>): Promise<Partial<NewFile>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const FileService = new FileServiceClass();
