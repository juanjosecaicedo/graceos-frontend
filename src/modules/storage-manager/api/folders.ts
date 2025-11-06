import {CrudApi} from "@/lib/api/CrudApi";
import {FolderTreFlat, FolderWithFIles} from "@/modules/storage-manager/types/folders";
import {Root as RootFiles} from "@/modules/storage-manager/types/files"

class Folders extends CrudApi<any, any, any, any, any> {

  constructor(baseUrl: string) {
    const resourcePath = "/folders";
    super(baseUrl, resourcePath);
  }

  async getFolderPath(parentId: string) {
    const endpoint = `${this.resourcePath}/${parentId}/path`;
    return this.request(endpoint, {method: 'GET'});
  }

  async getSubfolders(parentId: string) {
    return this.request(`/folders?${parentId}`, {method: 'GET'});
  }

  async getFolderContents(parentId: string): Promise<FolderWithFIles> {
    const subfoldersPromise = await this.getSubfolders(parentId);
    const filesPromise = await this.request(`/files?${parentId}`, {
      method: 'GET'
    });

    return {
      folders: subfoldersPromise || {},
      files: filesPromise || {},
    };
  }

  async getFolderTree(): Promise<{ data: FolderTreFlat[] }> {
    return await this.request('/folders/tree?flat=true', {method: 'GET'});
  }
}

export const foldersApi = new Folders('/api');