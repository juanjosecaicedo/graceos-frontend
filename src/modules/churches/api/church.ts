import {CrudApi} from "@/lib/api/CrudApi";

class Church extends CrudApi<any, any, any, any, any> {
  constructor(baseUrl: string) {
    super(baseUrl, "/churches");
  }
}

export const ChurchApi = new Church('/api')