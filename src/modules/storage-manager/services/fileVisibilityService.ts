import { NewFileVisibility, fileVisibilities } from "@/modules/storage-manager/db-schema/fileVisibilities";
import { BaseService } from "@/services/baseService";
import { FileVisibilityRepository } from "@/modules/storage-manager/repositories/fileVisibilityRepository";

class FileVisibilityServiceClass extends BaseService<typeof FileVisibilityRepository, NewFileVisibility, any> {
  constructor() {
    super(FileVisibilityRepository);
  }

  async listChurchIdsByFile(fileId: number): Promise<number[]> {
    return await (this.repository as any).listChurchIdsByFile(fileId);
  }

  async replaceForFile(fileId: number, churchIds: number[]): Promise<void> {
    return await (this.repository as any).replaceForFile(fileId, churchIds);
  }

  protected getFilterConfig() {
    return {};
  }

  protected getSortConfig() {
    return {
      createdAt: fileVisibilities.createdAt,
      updatedAt: fileVisibilities.updatedAt,
    };
  }

  protected getDefaultSort() {
    return { field: fileVisibilities.createdAt, direction: 'desc' as const };
  }

  protected async beforeCreate(data: NewFileVisibility): Promise<NewFileVisibility> {
    return data;
  }

  protected async beforeUpdate(id: number, data: Partial<NewFileVisibility>): Promise<Partial<NewFileVisibility>> {
    return data;
  }
}

export const FileVisibilityService = new FileVisibilityServiceClass();
