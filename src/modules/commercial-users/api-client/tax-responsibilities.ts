import { CrudApi } from "@/lib/api/CrudApi";
import {
  Filters,
  Root,
  CreateData,
  UpdateData,
  DataResponse,
} from "@/modules/commercial-users/types/tax-responsibilities";

class TaxResponsibilities extends CrudApi<
  DataResponse,
  Root,
  Filters,
  CreateData,
  UpdateData
> {
  constructor() {
    super("/api", "/tax-responsibilities");
  }
}

export const taxResponsibilitiesApi = new TaxResponsibilities();

