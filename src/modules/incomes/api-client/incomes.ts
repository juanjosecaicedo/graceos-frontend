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

  async getNotInvoiced(filters: { search?: string; page?: number; per_page?: number; church_id?: number } = {}): Promise<IncomesCollection> {
    const queryString = this.createQueryStringFromFilters(filters)
    return this.request<IncomesCollection>(`${this.resourcePath}/not-invoiced${queryString ? `?${queryString}` : ""}`, {
      method: "GET",
    })
  }

  async createBulk(data: CreateBulkData): Promise<{ data: IncomeResource[] }> {
    return await this.request<{ data: IncomeResource[] }>(`${this.resourcePath}/bulk`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getStats({ churchId, year }: { churchId?: number; year?: number }) {
    const filters: Record<string, number> = {};
    if (churchId) filters.church_id = churchId;
    if (year) filters.year = year;
    const queryString = this.createQueryStringFromFilters(filters);
    return this.request<StatsRoot>(`${this.resourcePath}/statistics?${queryString}`, {
      method: "GET",
    });
  }

  async sendToSiigo(
    id: string | number,
    data: { customer_identification: string; type?: string },
  ) {
    return this.request<{ message: string; income?: IncomeResource }>(
      `${this.resourcePath}/${id}/send-to-siigo`,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    );
  }
}

export const IncomesApi = new Incomes();
