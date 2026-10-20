import { BaseApi } from "@/lib/api/baseApi"
import {
  AbsenceResource,
  AbsencesCollection,
  AbsenceFilters,
  CreateAbsenceData,
  UpdateAbsenceData,
  RejectAbsenceData,
  VacationBalance,
  AbsenceStatistics,
  AbsenceSettings,
} from "../types"

class AbsencesApi extends BaseApi {
  constructor() {
    super("/api")
  }

  async index(filters: AbsenceFilters = {}): Promise<AbsencesCollection> {
    const qs = this.createQueryStringFromFilters(filters)
    return this.request<AbsencesCollection>(`/absences${qs ? `?${qs}` : ""}`, {
      method: "GET",
    })
  }

  async getById(id: string | number): Promise<AbsenceResource> {
    const res = await this.request<{ data: AbsenceResource }>(`/absences/${id}`, {
      method: "GET",
    })
    return res.data
  }

  async create(data: CreateAbsenceData): Promise<{ message: string; absence: AbsenceResource }> {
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

      return this.request<{ message: string; absence: AbsenceResource }>("/absences", {
        method: "POST",
        body: formData,
        headers: { "Content-Type": "" },
      })
    }

    return this.request<{ message: string; absence: AbsenceResource }>("/absences", {
      method: "POST",
      body: JSON.stringify(data),
      headers: { "Content-Type": "application/json" },
    })
  }

  async update(
    id: string | number,
    data: UpdateAbsenceData
  ): Promise<{ message: string; absence: AbsenceResource }> {
    if (data.certificate) {
      const formData = new FormData()
      formData.append("_method", "PUT")
      Object.entries(data).forEach(([key, val]) => {
        if (val !== undefined && val !== null && key !== "id") {
          if (key === "certificate" && val instanceof File) {
            formData.append("certificate", val)
          } else {
            formData.append(key, String(val))
          }
        }
      })

      return this.request<{ message: string; absence: AbsenceResource }>(`/absences/${id}`, {
        method: "POST",
        body: formData,
        headers: { "Content-Type": "" },
      })
    }

    return this.request<{ message: string; absence: AbsenceResource }>(`/absences/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
      headers: { "Content-Type": "application/json" },
    })
  }

  async delete(id: string | number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/absences/${id}`, {
      method: "DELETE",
    })
  }

  async approve(id: string | number): Promise<{ message: string; absence: AbsenceResource }> {
    return this.request<{ message: string; absence: AbsenceResource }>(`/absences/${id}/approve`, {
      method: "POST",
    })
  }

  async reject(
    id: string | number,
    data: RejectAbsenceData
  ): Promise<{ message: string; absence: AbsenceResource }> {
    return this.request<{ message: string; absence: AbsenceResource }>(`/absences/${id}/reject`, {
      method: "POST",
      body: JSON.stringify(data),
      headers: { "Content-Type": "application/json" },
    })
  }

  async batchApprove(
    ids: (number | string)[]
  ): Promise<{ message: string; approved_count: number }> {
    return this.request<{ message: string; approved_count: number }>("/absences/batch-approve", {
      method: "POST",
      body: JSON.stringify({ ids }),
      headers: { "Content-Type": "application/json" },
    })
  }

  async batchReject(
    ids: (number | string)[],
    rejection_reason: string
  ): Promise<{ message: string; rejected_count: number }> {
    return this.request<{ message: string; rejected_count: number }>("/absences/batch-reject", {
      method: "POST",
      body: JSON.stringify({ ids, rejection_reason }),
      headers: { "Content-Type": "application/json" },
    })
  }

  async getStatistics(church_id?: number): Promise<AbsenceStatistics> {
    const qs = church_id ? `?church_id=${church_id}` : ""
    return this.request<AbsenceStatistics>(`/absences/statistics${qs}`, {
      method: "GET",
    })
  }

  async getVacationBalance(params: {
    absentable_type?: string
    absentable_id?: number
    employee_id?: number
    pastor_id?: number
  }): Promise<VacationBalance> {
    let endpoint = "/absences/vacation-balance"
    const searchParams = new URLSearchParams()
    if (params.employee_id) {
      endpoint = `/employees/${params.employee_id}/vacation-balance`
    } else if (params.pastor_id) {
      endpoint = `/pastors/${params.pastor_id}/vacation-balance`
    } else {
      if (params.absentable_type) searchParams.set("absentable_type", params.absentable_type)
      if (params.absentable_id) searchParams.set("absentable_id", String(params.absentable_id))
      const qs = searchParams.toString()
      if (qs) endpoint = `/absences/vacation-balance?${qs}`
    }

    const res = await this.request<{ data: VacationBalance }>(endpoint, { method: "GET" })
    return res.data
  }

  async getSettings(): Promise<AbsenceSettings> {
    const res = await this.request<{ data: AbsenceSettings }>("/absences/settings", {
      method: "GET",
    })
    return res.data
  }

  async updateSettings(data: AbsenceSettings): Promise<{ message: string; data: AbsenceSettings }> {
    return this.request<{ message: string; data: AbsenceSettings }>("/absences/settings", {
      method: "PUT",
      body: JSON.stringify(data),
      headers: { "Content-Type": "application/json" },
    })
  }
}

export const absencesApi = new AbsencesApi()
