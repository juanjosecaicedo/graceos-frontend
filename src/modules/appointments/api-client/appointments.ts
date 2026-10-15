import { CrudApi } from '@/lib/api/CrudApi'
import {
  AppointmentResource,
  AppointmentsCollection,
  AppointmentCategoryResource,
  AppointmentCategoriesCollection,
  AppointmentSettings,
  AppointmentFilters,
  AppointmentCategoryFilters,
  CreateAppointmentData,
  UpdateAppointmentData,
  CreateCategoryData,
  UpdateCategoryData,
  AssignData,
  RejectData,
  AbsentData,
  MeetingLinkData,
  AvailableAssignee,
} from '../types'

class AppointmentsApi extends CrudApi<
  { data: AppointmentResource },
  AppointmentsCollection,
  AppointmentFilters,
  CreateAppointmentData,
  UpdateAppointmentData
> {
  constructor() {
    super('/api', '/appointments')
  }

  async assign(id: string | number, data: AssignData): Promise<{ data: AppointmentResource }> {
    return this.request(`/appointments/${id}/assign`, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateMeetingLink(id: string | number, data: MeetingLinkData): Promise<{ data: AppointmentResource }> {
    return this.request(`/appointments/${id}/meeting-link`, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async confirm(id: string | number): Promise<{ data: AppointmentResource }> {
    return this.request(`/appointments/${id}/confirm`, {
      method: 'POST',
    })
  }

  async reject(id: string | number, data: RejectData): Promise<{ data: AppointmentResource }> {
    return this.request(`/appointments/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async markAbsent(id: string | number, data: AbsentData): Promise<{ data: AppointmentResource }> {
    return this.request(`/appointments/${id}/absent`, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async getSettings(): Promise<AppointmentSettings> {
    const response = await this.request<{ data: AppointmentSettings }>(`/appointments/settings`, { method: 'GET' })
    return response.data
  }

  async updateSettings(data: AppointmentSettings): Promise<AppointmentSettings> {
    const response = await this.request<{ data: AppointmentSettings }>(`/appointments/settings`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
    return response.data
  }

  async getAvailableAssignees(church_id?: number | null): Promise<{ data: AvailableAssignee[] }> {
    const qs = church_id ? `?church_id=${church_id}` : ''
    return this.request(`/appointments/available-assignees${qs}`, { method: 'GET' })
  }

  async getCategories(filters: AppointmentCategoryFilters = {}): Promise<AppointmentCategoriesCollection> {
    const qs = this.createQueryStringFromFilters(filters)
    return this.request(`/appointments/categories${qs ? `?${qs}` : ''}`, { method: 'GET' })
  }

  async createCategory(data: CreateCategoryData): Promise<{ data: AppointmentCategoryResource }> {
    return this.request(`/appointments/categories`, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateCategory(
    id: string | number,
    data: UpdateCategoryData
  ): Promise<{ data: AppointmentCategoryResource }> {
    return this.request(`/appointments/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deleteCategory(id: string | number): Promise<void> {
    return this.request(`/appointments/categories/${id}`, { method: 'DELETE' })
  }

  async countByStatus(): Promise<{ data: { pending: number; confirmed: number; rejected: number; absent: number } }> {
    return this.request(`/appointments/count-by-status`, { method: 'GET' })
  }

  async getCategoriesPublic(): Promise<AppointmentCategoriesCollection> {
    return this.request(`/appointments/public/categories`, { method: 'GET' })
  }
}

export const appointmentsApi = new AppointmentsApi()
