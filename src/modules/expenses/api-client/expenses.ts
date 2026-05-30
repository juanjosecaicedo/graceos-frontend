import { CrudApi } from "@/lib/api/CrudApi";
import { ExpenseResource, ExpensesCollection, Filters, CreateData, UpdateData } from "../types/expenses";
import { Root as StatsRoot } from "@/modules/expenses/types/stats";

class Expenses extends CrudApi<{ data: ExpenseResource }, ExpensesCollection, Filters, CreateData, UpdateData> {
  constructor() {
    super("/api", "/expenses");
  }

  async getStats({ churchId }: { churchId?: number }) {
    const queryString = this.createQueryStringFromFilters({ churchId });
    return this.request<StatsRoot>(`${this.resourcePath}/statistics?${queryString}`, {
      method: "GET",
    });
  }
}

export const ExpensesApi = new Expenses();
