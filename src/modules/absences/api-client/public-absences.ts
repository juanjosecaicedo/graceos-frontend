import { BaseApi } from "@/lib/api/baseApi"
import {
  AbsenceResource,
  AbsencesCollection,
  PublicCreateAbsenceData,
  PublicAbsenceFilters,
  VacationBalance,
  PublicAbsenceCategoryOption,
  PublicAbsenceTypeOption,
} from "../types"

export interface PublicAbsenceTypesResponse {
  categories: PublicAbsenceCategoryOption[]
  types: PublicAbsenceTypeOption[]
}

class PublicAbsencesApi extends BaseApi {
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
      const formData = new FormData()
      Object.entries(data).forEach(([key, val]) => {
        if (val !== undefined && val !== null) {
          if (key === "certificate" && val instanceof File) {
            formData.append("certificate", val)
          } else {
            formData.append(key, String(val))
          }
        }
      })

      return this.request<{ message?: string; absence: AbsenceResource }>("", {
        method: "POST",
        body: formData,
        headers: { "Content-Type": "" },
      })
    }

    return this.request<{ message?: string; absence: AbsenceResource }>("", {
      method: "POST",
      body: JSON.stringify(data),
      headers: { "Content-Type": "application/json" },
    })
  }

  async cancelAbsence(
    id: string | number,
    params: { member_id?: string | number; document_number?: string } = {}
  ): Promise<{ message?: string; absence: AbsenceResource }> {
    const qs = this.createQueryStringFromFilters(params)
    return this.request<{ message?: string; absence: AbsenceResource }>(
      `/${id}/cancel${qs ? `?${qs}` : ""}`,
      { method: "DELETE" }
    )
  }

  async getVacationBalance(
    params: { member_id?: string | number; document_number?: string } = {}
  ): Promise<{ data: VacationBalance }> {
    const qs = this.createQueryStringFromFilters(params)
    return this.request<{ data: VacationBalance }>(`/vacation-balance${qs ? `?${qs}` : ""}`, {
      method: "GET",
    })
  }

  async getTypes(): Promise<PublicAbsenceTypesResponse> {
    return this.request<PublicAbsenceTypesResponse>("/types", {
      method: "GET",
    })
  }
}

export const publicAbsencesApi = new PublicAbsencesApi()
