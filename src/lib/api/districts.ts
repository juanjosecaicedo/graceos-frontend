import {CrudApi} from "@/lib/api/CrudApi";
import {CreateData, District, Filters, Root, UpdateData} from "@/types/districts";

class Districts extends CrudApi<District, Root, Filters, CreateData, UpdateData> {
  constructor(baseUrl: string) {
    super(baseUrl, '/districts')
  }
}

export const districtsApi = new Districts('/api')