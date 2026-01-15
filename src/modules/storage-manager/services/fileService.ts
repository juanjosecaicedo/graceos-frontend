import { NewFile, files } from "@/modules/storage-manager/db-schema/files";
import { FileRepository } from "@/modules/storage-manager/repositories/fileRepository";
import { BaseService, ServiceContext } from "@/services/baseService";
import { deleteFile } from "@/lib/s3/client";

class FileServiceClass extends BaseService<typeof FileRepository, NewFile, any> {
  constructor() {
    super(FileRepository);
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
      folderId: { field: files.folderId, type: 'exact' as const },
      churchIds: { field: files.ownerChurchId, type: 'in' as const }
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

  protected async beforeDelete(id: number, ctx?: ServiceContext): Promise<void> {
    try {
      const result = await this.repository.getById(id);
      if (result && result.length > 0) {
        const file = result[0];
        if (file.url) {
          await deleteFile(file.url);
        }
      }
    } catch (error) {
      console.error("Error deleting file from S3 in beforeDelete:", error);
      // We choose not to throw here to allow DB deletion to proceed, 
      // or we could throw to prevent DB deletion if S3 fails.
      // Usually better to ensure consistency, but if S3 is down, we might want to clean DB.
      // Given the requirement "also delete from bucket", we try our best.
    }
  }
}

export const FileService = new FileServiceClass();
