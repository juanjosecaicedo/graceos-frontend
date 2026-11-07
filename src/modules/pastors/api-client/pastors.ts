import { CrudApi } from "@/lib/api/CrudApi"
import {
  PastorResource,
  PastorsCollection,
  PastorFilters,
  PastorCreateData,
  PastorUpdateData,
  ChurchHistoryResource,
  ChurchHistoriesCollection,
  ChurchHistoryCreateData,
  ChurchHistoryUpdateData,
} from "@/modules/pastors/types"

class PastorsApiClass extends CrudApi<
  { message: string; pastor: PastorResource },
  PastorsCollection,
  PastorFilters,
  PastorCreateData,
  PastorUpdateData
> {
  constructor() {
    super("/api", "/pastors")
  }

  async getById(id: string | number): Promise<PastorResource> {
    const res = await this.request<{ data: PastorResource }>(`${this.resourcePath}/${id}`)
    return res.data
  }

  async getChurchHistories(pastorId: string | number): Promise<ChurchHistoriesCollection> {
    return this.request<ChurchHistoriesCollection>(`${this.resourcePath}/${pastorId}/church-histories`)
  }

  async createChurchHistory(
    pastorId: string | number,
    data: ChurchHistoryCreateData
  ): Promise<{ message: string; church_history: ChurchHistoryResource }> {
    return this.request<{ message: string; church_history: ChurchHistoryResource }>(
      `${this.resourcePath}/${pastorId}/church-histories`,
      { method: "POST", body: JSON.stringify(data) }
    )
  }

  async updateChurchHistory(
    historyId: string | number,
    data: Partial<ChurchHistoryUpdateData>
  ): Promise<{ message: string; church_history: ChurchHistoryResource }> {
    return this.request<{ message: string; church_history: ChurchHistoryResource }>(
      `/pastor-church-histories/${historyId}`,
      { method: "PATCH", body: JSON.stringify(data) }
    )
  }

  async deleteChurchHistory(historyId: string | number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/pastor-church-histories/${historyId}`, {
      method: "DELETE",
    })
  }
}

export const PastorsApi = new PastorsApiClass()
