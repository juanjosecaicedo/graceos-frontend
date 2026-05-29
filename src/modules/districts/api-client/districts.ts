import { CrudApi } from "@/lib/api/CrudApi";
import { DistrictResource, DistrictsCollection, Filters, CreateData, UpdateData } from "../types";

class Districts extends CrudApi<{ data: DistrictResource }, DistrictsCollection, Filters, CreateData, UpdateData> {
  constructor() {
    super('/api/', 'districts')
  }
}

export const districtsApi = new Districts()
