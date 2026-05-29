import { CrudApi } from "@/lib/api/CrudApi";
import { ServiceResource, ServicesCollection, Filters, CreateData, UpdateData } from "../types";

class Services extends CrudApi<{ data: ServiceResource }, ServicesCollection, Filters, CreateData, UpdateData> {
  constructor() {
    super('/api/', 'services')
  }
}

export const servicesApi = new Services()
