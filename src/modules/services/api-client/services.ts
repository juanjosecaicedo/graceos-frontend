import { CrudApi } from "@/lib/api/CrudApi";
import { Service, Root, Filters, CreateData, UpdateData } from "../types";

class Services extends CrudApi<{ data: Service }, Root, Filters, CreateData, UpdateData> {
  constructor() {
    super('/api/', 'services')
  }
}

export const servicesApi = new Services()