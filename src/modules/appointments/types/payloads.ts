import { BaseFilters } from '@/types/Api'
import { AppointmentStatus, AppointmentType } from './models'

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

export type UpdateCategoryData = Partial<CreateCategoryData>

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

