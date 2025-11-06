import { NewFolder, folders } from "@/modules/storage-manager/db-schema/folders";
import { FolderRepository } from "@/modules/storage-manager/repositories/folderRepository";
import { BaseService } from "@/services/baseService";

class FolderServiceClass extends BaseService<typeof FolderRepository, NewFolder, any> {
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
      search: { field: folders.name, type: 'search' as const },
      parentId: { field: folders.parentId, type: 'exact' as const },
      notParentId: { field: folders.parentId, type: 'isNull' as const },
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: folders.name,
      createdAt: folders.createdAt,
      updatedAt: folders.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: folders.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewFolder): Promise<NewFolder> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewFolder>): Promise<Partial<NewFolder>> {
    // Add any pre-processing logic here
    return data;
  }

  public async getFolderTree() {
    return await (this.repository as any).getFlattenedTree();
  }
}

export const FolderService = new FolderServiceClass();
