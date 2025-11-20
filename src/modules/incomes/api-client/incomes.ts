import {CrudApi} from "@/lib/api/CrudApi";
import {Income, IncomesRoot, Filters, CreateData, UpdateData} from "@/modules/incomes/types/incomes";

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
    super('/api', '/incomes');
  }
}

export const IncomesApi = new Incomes();