import { CrudApi } from "@/lib/api/CrudApi";
import { ExpensesRoot, Expense, CreateData, UpdateData, Filters } from "../types/expenses";
import { Root as StatsRoot } from "@/modules/expenses/types/stats"

class Expenses extends CrudApi<{ data: Expense }, ExpensesRoot, Filters, CreateData, UpdateData> {
  constructor() {
    super('/api', '/finances/expenses')
  }

  async getStats() {
    return this.request<StatsRoot>(`${this.resourcePath}/statistics`, {
      method: 'GET'
    });
  }
}

export const ExpensesApi = new Expenses()