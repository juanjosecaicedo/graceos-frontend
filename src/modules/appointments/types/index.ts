import { ApiCollection, ApiResource, BaseFilters } from '@/types/Api'

export type AppointmentStatus =
  | 'pending'
  | 'confirmed'
  | 'completed'
  | 'cancelled'
  | 'rejected'
  | 'absent'

export type AppointmentType = 'in_person' | 'virtual'

export interface MemberSummary {
  id: number
  first_name: string
  last_name: string
  email: string
  phone: string | null
  color: string
}

export interface AppointmentCategoryAttributes {
  name: string
  description: string | null
  color: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export type AppointmentCategoryResource = ApiResource<AppointmentCategoryAttributes>
export type AppointmentCategoriesCollection = ApiCollection<AppointmentCategoryAttributes>

export interface AppointmentAttributes {
  member_id: number
  church_id: number | null
  appointment_category_id: number | null
  assignee_id: number | null
  assigned_by: number | null
  type: AppointmentType
  type_label: string
  status: AppointmentStatus
  status_label: string
  scheduled_at: string
  notes: string | null
  location: string | null
  meeting_link: string | null
  rejection_reason: string | null
  absence_reason: string | null
  marked_absent_at: string | null
  confirmed_at: string | null
  cancelled_at: string | null
  member: { data: MemberSummary } | null
  assignee: { data: MemberSummary } | null
  category: { data: AppointmentCategoryResource } | null
  created_at: string
  updated_at: string
}

export type AppointmentResource = ApiResource<AppointmentAttributes>
export type AppointmentsCollection = ApiCollection<AppointmentAttributes>

export interface AppointmentSettings {
  appointments_enabled: boolean
  min_advance_hours: number
  max_advance_days: number
  allowed_weekdays: number[]
  max_appointments_per_day_per_member: number
  require_confirmation: boolean
  cancellation_hours: number
  reminder_hours: number
}

export interface AppointmentFilters extends BaseFilters {
  status?: AppointmentStatus
  type?: AppointmentType
  date?: string
  /** Range filter for the calendar view, format "yyyy-MM-dd HH:mm:ss". */
  start_date?: string
  end_date?: string
  assignee_id?: number
  category_id?: number
  church_id?: number
  sort_by?: 'scheduled_at' | 'created_at' | 'status'
  sort_order?: 'asc' | 'desc'
}

export interface AppointmentCategoryFilters extends BaseFilters {
  is_active?: boolean
}

export interface CreateAppointmentData {
  member_id: number
  church_id?: number
  appointment_category_id?: number
  assignee_id?: number
  type: AppointmentType
  scheduled_at: string
  notes?: string
  location?: string
  meeting_link?: string
}

export interface UpdateAppointmentData {
  appointment_category_id?: number
  scheduled_at?: string
  notes?: string
  location?: string
  meeting_link?: string
}

export interface CreateCategoryData {
  name: string
  description?: string
  color: string
  is_active: boolean
}

export interface UpdateCategoryData extends Partial<CreateCategoryData> { }

export interface AssignData {
  assignee_id: number
}

export interface RejectData {
  reason: string
}

export interface AbsentData {
  reason: string
}

export interface MeetingLinkData {
  meeting_link: string
}

export interface AvailableAssignee {
  id: number
  first_name: string
  last_name: string
  email: string
  phone: string | null
  is_pastor: boolean
}
