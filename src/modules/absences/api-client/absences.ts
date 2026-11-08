import { BaseApi } from "@/lib/api/baseApi"
import {
  AbsenceFilters, AbsenceResource, AbsenceSettings, AbsencesCollection, AbsenceStatistics,
  BatchAbsencesResponse, CreateAbsenceData, PublicAbsenceCategoryOption, PublicAbsenceTypeOption,
  RejectAbsenceData, UpdateAbsenceData, VacationBalance,
} from "../types"
import { buildAbsenceFormData } from "../utils/form-data"

class AbsencesApi extends BaseApi {
  constructor() {
    super("/api")
  }

  async index(filters: AbsenceFilters = {}): Promise<AbsencesCollection> {
    const qs = this.createQueryStringFromFilters(filters)
    return this.request<AbsencesCollection>(`/absences${qs ? `?${qs}` : ""}`, { method: "GET" })
  }

  async getById(id: string | number): Promise<AbsenceResource> {
    const res = await this.request<{ data: AbsenceResource }>(`/absences/${id}`, { method: "GET" })
    return res.data
  }

  async create(data: CreateAbsenceData): Promise<{ message: string; absence: AbsenceResource }> {
    if (data.certificate) {
      const body = buildAbsenceFormData(data as unknown as Record<string, unknown>)
      return this.request("/absences", { method: "POST", body, headers: { "Content-Type": "" } })
    }
    return this.request("/absences", { method: "POST", body: JSON.stringify(data) })
  }

  async update(id: string | number, data: UpdateAbsenceData): Promise<{ message: string; absence: AbsenceResource }> {
    if (data.certificate) {
      const body = buildAbsenceFormData(data as unknown as Record<string, unknown>, { method: "PUT", excludeKeys: ["id"] })
      return this.request(`/absences/${id}`, { method: "POST", body, headers: { "Content-Type": "" } })
    }
    return this.request(`/absences/${id}`, { method: "PUT", body: JSON.stringify(data) })
  }

  async delete(id: string | number): Promise<{ message: string }> {
    return this.request(`/absences/${id}`, { method: "DELETE" })
  }

  async approve(id: string | number): Promise<{ message: string; absence: AbsenceResource }> {
    return this.request(`/absences/${id}/approve`, { method: "POST" })
  }

  async reject(id: string | number, data: RejectAbsenceData): Promise<{ message: string; absence: AbsenceResource }> {
    return this.request(`/absences/${id}/reject`, { method: "POST", body: JSON.stringify(data) })
  }

  async batchApprove(ids: (number | string)[]): Promise<BatchAbsencesResponse> {
    return this.request("/absences/batch-approve", { method: "POST", body: JSON.stringify({ ids }) })
  }

  async batchReject(ids: (number | string)[], rejection_reason: string): Promise<BatchAbsencesResponse> {
    return this.request("/absences/batch-reject", { method: "POST", body: JSON.stringify({ ids, rejection_reason }) })
  }

  async getTypes(): Promise<{ categories: PublicAbsenceCategoryOption[]; types: PublicAbsenceTypeOption[] }> {
    return this.request("/absences/types", { method: "GET" })
  }

  async getStatistics(church_id?: number): Promise<AbsenceStatistics> {
    const qs = church_id ? `?church_id=${church_id}` : ""
    return this.request(`/absences/statistics${qs}`, { method: "GET" })
  }

  async getVacationBalance(params: { absentable_type?: string; absentable_id?: number; employee_id?: number; pastor_id?: number }): Promise<VacationBalance> {
    let endpoint = "/absences/vacation-balance"
    if (params.employee_id) endpoint = `/employees/${params.employee_id}/vacation-balance`
    else if (params.pastor_id) endpoint = `/pastors/${params.pastor_id}/vacation-balance`
    else {
      const qs = this.createQueryStringFromFilters(params)
      if (qs) endpoint = `/absences/vacation-balance?${qs}`
    }
    const res = await this.request<{ data: VacationBalance }>(endpoint, { method: "GET" })
    return res.data
  }

  async getSettings(): Promise<AbsenceSettings> {
    const res = await this.request<{ data: AbsenceSettings }>("/absences/settings", { method: "GET" })
    return res.data
  }

  async updateSettings(data: AbsenceSettings): Promise<{ message: string; data: AbsenceSettings }> {
    return this.request("/absences/settings", { method: "PUT", body: JSON.stringify(data) })
  }
}

export const absencesApi = new AbsencesApi()
