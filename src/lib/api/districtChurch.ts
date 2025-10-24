import {CrudApi} from "@/lib/api/CrudApi";

class DistrictChurch extends CrudApi<any, any, any, any, any> {
  constructor(baseUrl: string) {
    super(baseUrl, '/districts/churches');
  }
}

export const districtChurchApi = new DistrictChurch('/api')