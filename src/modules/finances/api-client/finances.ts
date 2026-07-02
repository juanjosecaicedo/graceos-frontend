import { BaseApi } from "@/lib/api/baseApi";
import { StatisticsResponse } from "../types";

class FinancesApiClass extends BaseApi {
  constructor() {
    super("/api");
  }

  async getStatistics(): Promise<StatisticsResponse> {
    const result = await this.request<{ data: StatisticsResponse }>("/finances/statistics");
    return result.data;
  }
}

export const FinancesApi = new FinancesApiClass();
