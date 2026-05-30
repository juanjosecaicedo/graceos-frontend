import { CrudApi } from "@/lib/api/CrudApi";
import {
  IncomeResource,
  IncomesCollection,
  Filters,
  CreateData,
  UpdateData,
  CreateBulkData,
} from "@/modules/incomes/types/incomes";
import { Root as StatsRoot } from "@/modules/incomes/types/stats";

class Incomes extends CrudApi<{ data: IncomeResource }, IncomesCollection, Filters, CreateData, UpdateData> {
  constructor() {
    super("/api", "/incomes");
  }

  async createBulk(data: CreateBulkData): Promise<{ data: IncomeResource[] }> {
    return await this.request<{ data: IncomeResource[] }>(`${this.resourcePath}/bulk`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getStats({ churchId }: { churchId?: number }) {
    const queryString = this.createQueryStringFromFilters({ churchId })
    return this.request<StatsRoot>(`${this.resourcePath}/statistics?${queryString}`, {
      method: "GET",
    });
  }
}

export const IncomesApi = new Incomes();
