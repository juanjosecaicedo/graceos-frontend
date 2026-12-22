import { ApiCollection, ApiResource } from '@/types/Api'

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
  avatar_url?: string | null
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

export interface AvailableAssignee {
  id: number
  first_name: string
  last_name: string
  email: string
  phone: string | null
  is_pastor: boolean
}

