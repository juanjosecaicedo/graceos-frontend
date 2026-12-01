import { MemberBoundApi } from '@/modules/members/api-client/member-auth'
import {
  AppointmentsCollection,
  AppointmentCategoriesCollection,
  AppointmentResource,
  AppointmentType,
} from '../types'

export interface CreatePublicAppointmentPayload {
  member_id: number | string
  appointment_category_id: number | string
  type: AppointmentType
  scheduled_at: string
  notes?: string
  location?: string
  meeting_link?: string
}

export interface AvailableSlotsResponse {
  data: {
    date: string
    booked: string[]
  }
}

class PublicAppointmentsApi extends MemberBoundApi {
  constructor() {
    super('/api/appointments/public')
  }

  async getAppointments(params: {
    member_id?: number | string
    document_number?: string
    page?: number
    per_page?: number
    status?: string
    type?: string
    date?: string
  }): Promise<AppointmentsCollection> {
    const qs = this.createQueryStringFromFilters(params)
    return this.request<AppointmentsCollection>(`/appointments${qs ? `?${qs}` : ''}`)
  }

  async getCategories(params?: {
    search?: string
    page?: number
    per_page?: number
  }): Promise<AppointmentCategoriesCollection> {
    const qs = params ? this.createQueryStringFromFilters(params) : ''
    return this.request<AppointmentCategoriesCollection>(`/categories${qs ? `?${qs}` : ''}`)
  }

  async getAvailableSlots(date: string, assigneeId?: number | string): Promise<AvailableSlotsResponse> {
    const params: Record<string, string> = { date }
    if (assigneeId) params.assignee_id = String(assigneeId)
    const qs = this.createQueryStringFromFilters(params)
    return this.request<AvailableSlotsResponse>(`/available-slots?${qs}`)
  }

  async createAppointment(data: CreatePublicAppointmentPayload): Promise<{ message?: string; appointment: AppointmentResource }> {
    return this.request<{ message?: string; appointment: AppointmentResource }>('/appointments', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async getAppointmentDetail(id: string | number, documentNumber: string): Promise<{ data: AppointmentResource }> {
    return this.request<{ data: AppointmentResource }>(`/appointments/${id}?document_number=${encodeURIComponent(documentNumber)}`)
  }

  async cancelAppointment(id: string | number, documentNumber: string): Promise<{ message?: string }> {
    return this.request<{ message?: string }>(`/appointments/${id}/cancel?document_number=${encodeURIComponent(documentNumber)}`, {
      method: 'DELETE',
    })
  }
}

export const publicAppointmentsApi = new PublicAppointmentsApi()
