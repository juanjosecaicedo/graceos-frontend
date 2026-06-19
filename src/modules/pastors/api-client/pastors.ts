import { CrudApi } from "@/lib/api/CrudApi"
import {
  PastorResource,
  PastorsCollection,
  PastorFilters,
  PastorCreateData,
  PastorUpdateData,
  ContractResource,
  ContractsCollection,
  ContractCreateData,
  ContractUpdateData,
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

  async getContracts(pastorId: string | number): Promise<ContractsCollection> {
    return this.request<ContractsCollection>(`${this.resourcePath}/${pastorId}/contracts`)
  }

  async createContract(pastorId: string | number, data: ContractCreateData): Promise<{ message: string; contract: ContractResource }> {
    return this.request<{ message: string; contract: ContractResource }>(
      `${this.resourcePath}/${pastorId}/contracts`,
      { method: "POST", body: JSON.stringify(data) }
    )
  }

  async updateContract(contractId: string | number, data: Partial<ContractUpdateData>): Promise<{ message: string; contract: ContractResource }> {
    return this.request<{ message: string; contract: ContractResource }>(
      `/pastor-contracts/${contractId}`,
      { method: "PATCH", body: JSON.stringify(data) }
    )
  }

  async deleteContract(contractId: string | number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/pastor-contracts/${contractId}`, { method: "DELETE" })
  }

  async getChurchHistories(pastorId: string | number): Promise<ChurchHistoriesCollection> {
    return this.request<ChurchHistoriesCollection>(`${this.resourcePath}/${pastorId}/church-histories`)
  }

  async createChurchHistory(pastorId: string | number, data: ChurchHistoryCreateData): Promise<{ message: string; church_history: ChurchHistoryResource }> {
    return this.request<{ message: string; church_history: ChurchHistoryResource }>(
      `${this.resourcePath}/${pastorId}/church-histories`,
      { method: "POST", body: JSON.stringify(data) }
    )
  }

  async updateChurchHistory(historyId: string | number, data: Partial<ChurchHistoryUpdateData>): Promise<{ message: string; church_history: ChurchHistoryResource }> {
    return this.request<{ message: string; church_history: ChurchHistoryResource }>(
      `/pastor-church-histories/${historyId}`,
      { method: "PATCH", body: JSON.stringify(data) }
    )
  }

  async deleteChurchHistory(historyId: string | number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/pastor-church-histories/${historyId}`, { method: "DELETE" })
  }
}

export const PastorsApi = new PastorsApiClass()
