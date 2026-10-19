import { BaseApi } from "@/lib/api/baseApi"
import {
  ContractCreateData,
  ContractResource,
  ContractsCollection,
} from "../types"

export class ContractsApiClient extends BaseApi {
  constructor() {
    super("/api")
  }

  async getContracts(
    parentType: "pastors" | "employees",
    parentId: string | number
  ): Promise<ContractsCollection> {
    return this.request<ContractsCollection>(`/${parentType}/${parentId}/contracts`)
  }

  async createContract(
    parentType: "pastors" | "employees",
    parentId: string | number,
    data: ContractCreateData
  ): Promise<{ message: string; contract: ContractResource }> {
    return this.request<{ message: string; contract: ContractResource }>(
      `/${parentType}/${parentId}/contracts`,
      { method: "POST", body: JSON.stringify(data) }
    )
  }

  async updateContract(
    contractId: string | number,
    data: Partial<ContractCreateData>
  ): Promise<{ message: string; contract: ContractResource }> {
    return this.request<{ message: string; contract: ContractResource }>(
      `/contracts/${contractId}`,
      { method: "PUT", body: JSON.stringify(data) }
    )
  }

  async deleteContract(contractId: string | number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/contracts/${contractId}`, {
      method: "DELETE",
    })
  }
}

export const ContractsApi = new ContractsApiClient()
