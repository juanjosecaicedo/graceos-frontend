import { MemberBoundApi } from "@/modules/members/api-client/member-auth"
import {
  AbsenceResource,
  AbsencesCollection,
  PublicCreateAbsenceData,
  PublicAbsenceFilters,
  VacationBalance,
  PublicAbsenceCategoryOption,
  PublicAbsenceTypeOption,
} from "../types"
import { buildAbsenceFormData } from "../utils/form-data"

export interface PublicAbsenceTypesResponse {
  categories: PublicAbsenceCategoryOption[]
  types: PublicAbsenceTypeOption[]
}

class PublicAbsencesApi extends MemberBoundApi {
  constructor() {
    super("/api/absences/public")
  }

  async getAbsences(params: PublicAbsenceFilters = {}): Promise<AbsencesCollection> {
    const qs = this.createQueryStringFromFilters(params)
    return this.request<AbsencesCollection>(`${qs ? `?${qs}` : ""}`)
  }

  async getById(
    id: string | number,
    params: { member_id?: string | number; document_number?: string } = {}
  ): Promise<{ data: AbsenceResource }> {
    const qs = this.createQueryStringFromFilters(params)
    return this.request<{ data: AbsenceResource }>(`/${id}${qs ? `?${qs}` : ""}`)
  }

  async createAbsence(
    data: PublicCreateAbsenceData
  ): Promise<{ message?: string; absence: AbsenceResource }> {
    if (data.certificate) {
      const formData = buildAbsenceFormData(data as unknown as Record<string, unknown>)
      return this.request("", { method: "POST", body: formData, headers: { "Content-Type": "" } })
    }
    return this.request("", { method: "POST", body: JSON.stringify(data) })
  }

  async cancelAbsence(
    id: string | number,
    params: { member_id?: string | number; document_number?: string } = {}
  ): Promise<{ message?: string; absence: AbsenceResource }> {
    const qs = this.createQueryStringFromFilters(params)
    return this.request(`/${id}/cancel${qs ? `?${qs}` : ""}`, { method: "DELETE" })
  }

  async getVacationBalance(
    params: { member_id?: string | number; document_number?: string } = {}
  ): Promise<{ data: VacationBalance }> {
    const qs = this.createQueryStringFromFilters(params)
    return this.request(`/vacation-balance${qs ? `?${qs}` : ""}`, { method: "GET" })
  }

  async getTypes(): Promise<PublicAbsenceTypesResponse> {
    return this.request("/types", { method: "GET" })
  }
}

export const publicAbsencesApi = new PublicAbsencesApi()
