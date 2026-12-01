import { CrudApi } from "@/lib/api/CrudApi";
import { ExpenseResource, ExpensesCollection, Filters, CreateData, UpdateData } from "../types/expenses";
import { Root as StatsRoot } from "@/modules/expenses/types/stats";

class Expenses extends CrudApi<{ data: ExpenseResource }, ExpensesCollection, Filters, CreateData, UpdateData> {
  constructor() {
    super("/api", "/expenses");
  }

  async getNotInvoiced(filters: { search?: string; page?: number; per_page?: number; church_id?: number } = {}): Promise<ExpensesCollection> {
    const queryString = this.createQueryStringFromFilters(filters)
    return this.request<ExpensesCollection>(`${this.resourcePath}/not-invoiced${queryString ? `?${queryString}` : ""}`, {
      method: "GET",
    })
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
    data: { supplier_identification: string },
  ) {
    return this.request<{ message: string; expense?: ExpenseResource }>(
      `${this.resourcePath}/${id}/send-to-siigo`,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    );
  }
}

export const ExpensesApi = new Expenses();
