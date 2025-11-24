import { CrudApi } from "@/lib/api/CrudApi";
import { Income, IncomesRoot, Filters, CreateData, UpdateData } from "@/modules/incomes/types/incomes";
import { IncomeMultipleFormData } from "@/modules/incomes/validations";
import { Root as StatsRoot } from "@/modules/incomes/types/stats";

/**
 * Represents the Incomes API and provides methods to interact with income-related endpoints.
 * This class extends the CrudApi base class to inherit basic CRUD functionality.
 *
 * @class Incomes
 * @extends {CrudApi<{ data: Income }, IncomesRoot, Filters, CreateData, UpdateData>}
 *
 * @description
 * Provides functionality for managing income data through the API. The base path for
 * income-related requests is pre-configured in the class constructor.
 */
class Incomes extends CrudApi<{ data: Income }, IncomesRoot, Filters, CreateData, UpdateData> {
  constructor() {
    super('/api', '/finances/incomes');
  }

  /**
   * Create multiple incomes at once
   * @param data The data used to create multiple incomes
   * @returns A promise that resolves to the created incomes
   */
  async createMultiple(data: IncomeMultipleFormData): Promise<{ data: Income[] }> {
    return await this.request<{ data: Income[] }>(`${this.resourcePath}/multiple`, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async getStats({ churchId }: { churchId?: number }) {
    const queryString = this.createQueryStringFromFilters({ churchId })
    return this.request<StatsRoot>(`${this.resourcePath}/statistics?${queryString}`, {
      method: 'GET'
    });
  }
}

export const IncomesApi = new Incomes();