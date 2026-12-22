import { ApiCollection, ApiResource } from "@/types/Api"

export type VolunteerOpportunityStatus = "open" | "closed" | "completed" | "cancelled"

export interface VolunteerOpportunityCreator {
  name: string
  email: string
  phone: string | null
  avatar?: string | null
}

export interface VolunteerOpportunityAttributes {
  church_id: number | null
  created_by: number | null
  title: string
  description: string
  required_skills: string[]
  time_commitment: string | null
  start_date: string
  end_date: string
  volunteers_needed: number
  status: VolunteerOpportunityStatus
  status_label: string
  enrolled_count: number
  spots_remaining: number
  is_full: boolean
  creator?: { data: VolunteerOpportunityCreator } | null
  created_at: string
  updated_at: string
}

export type VolunteerOpportunityResource = ApiResource<VolunteerOpportunityAttributes>
export type VolunteerOpportunitiesCollection = ApiCollection<VolunteerOpportunityAttributes>

/** Respuesta de Laravel para get/create/update de un solo recurso: { data } */
export interface VolunteerOpportunityResponse {
  data: VolunteerOpportunityResource
}

export interface VolunteerOpportunityCreateData {
  title: string
  description: string
  required_skills?: string[]
  time_commitment?: string
  start_date: string
  end_date: string
  volunteers_needed: number
  status?: VolunteerOpportunityStatus
  church_id?: number
}

export interface VolunteerOpportunityUpdateData extends Partial<VolunteerOpportunityCreateData> {
  id: number | string
}

export interface VolunteerOpportunityFilters {
  search?: string
  page?: number
  per_page?: number
  sort_by?: "start_date" | "end_date" | "created_at" | "title"
  sort_order?: "asc" | "desc"
  status?: VolunteerOpportunityStatus
  church_id?: number
  [key: string]: unknown
}

export interface VolunteerOpportunitySettings {
  volunteering_enabled: boolean
  enforce_capacity: boolean
  allow_waitlist: boolean
  require_approval: boolean
  allow_multiple_active_per_member: boolean
  allow_self_withdrawal: boolean
  withdrawal_notice_hours: number
  reminder_days_before_start: number
  auto_close_after_end_date: boolean
  notify_coordinator_on_enrollment: boolean
}
