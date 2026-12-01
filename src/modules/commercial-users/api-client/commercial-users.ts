import { CrudApi } from "@/lib/api/CrudApi";
import {
  CommercialUsersCollection,
  CreateData,
  DataResponse,
  Filters,
  UpdateData,
} from "@/modules/commercial-users/types/commercial-users";

class CommercialUsers extends CrudApi<DataResponse, CommercialUsersCollection, Filters, CreateData, UpdateData> {
  constructor() {
    super("/api", "/commercial-users");
  }

  async syncFromSiigo(): Promise<void> {
    return await this.request<void>(`${this.resourcePath}/sync-from-siigo`, {
      method: "POST",
    });
  }
}

export const commercialUsersApi = new CommercialUsers();
