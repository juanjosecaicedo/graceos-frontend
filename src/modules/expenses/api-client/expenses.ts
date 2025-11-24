import { CrudApi } from "@/lib/api/CrudApi";
import { ExpensesRoot, Expense, CreateData, UpdateData, Filters } from "../types/expenses";
import { Root as StatsRoot } from "@/modules/expenses/types/stats"

class Expenses extends CrudApi<{ data: Expense }, ExpensesRoot, Filters, CreateData, UpdateData> {
  constructor() {
    super('/api', '/finances/expenses')
  }

  async getStats({ churchId }: { churchId?: number }) {

    const queryString = this.createQueryStringFromFilters({ churchId })

    return this.request<StatsRoot>(`${this.resourcePath}/statistics?${queryString}`, {
      method: 'GET'
    });
  }
}

export const ExpensesApi = new Expenses()