import {CrudApi} from "@/lib/api/CrudApi";
import {
  Filters,
  Responsibility,
  Root,
  CreateData,
  UpdateData
} from "@/modules/commercial-users/types/tax-responsibilities"

class TaxResponsibilities extends CrudApi<Responsibility, Root, Filters, CreateData, UpdateData> {
  constructor() {
    super('/api', '/tax-responsibilities');
  }
}

export const taxResponsibilitiesApi = new TaxResponsibilities();