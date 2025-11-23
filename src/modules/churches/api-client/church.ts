import { CrudApi } from "@/lib/api/CrudApi";

class Church extends CrudApi<any, any, any, any, any> {
  constructor(baseUrl: string) {
    super(baseUrl, "/churches");
  }

  async getChurchesFromField() {
    return this.request(`${this.resourcePath}/field`)
  }
}

export const ChurchApi = new Church('/api')