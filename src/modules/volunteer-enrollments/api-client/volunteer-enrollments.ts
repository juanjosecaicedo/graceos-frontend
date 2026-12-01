import { CrudApi } from "@/lib/api/CrudApi"
import {
  VolunteerEnrollmentResponse,
  VolunteerEnrollmentsCollection,
  VolunteerEnrollmentFilters,
  VolunteerEnrollmentCreateData,
  VolunteerEnrollmentUpdateData,
} from "@/modules/volunteer-enrollments/types"

class VolunteerEnrollmentsApi extends CrudApi<
  VolunteerEnrollmentResponse,
  VolunteerEnrollmentsCollection,
  VolunteerEnrollmentFilters,
  VolunteerEnrollmentCreateData,
  VolunteerEnrollmentUpdateData
> {
  constructor() {
    super('/api/', 'volunteer-enrollments')
  }

  async approve(id: string | number): Promise<VolunteerEnrollmentResponse> {
    return this.request(`volunteer-enrollments/${id}/approve`, { method: 'POST' })
  }

  async reject(id: string | number, reason: string): Promise<VolunteerEnrollmentResponse> {
    return this.request(`volunteer-enrollments/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    })
  }

  async withdraw(id: string | number): Promise<VolunteerEnrollmentResponse> {
    return this.request(`volunteer-enrollments/${id}/withdraw`, { method: 'POST' })
  }
}

export const volunteerEnrollmentsApi = new VolunteerEnrollmentsApi()
