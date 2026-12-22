import { ApiCollection, ApiResource } from "@/types/Api"
import { VolunteerOpportunityResource } from "@/modules/volunteer-opportunities/types"

export type VolunteerEnrollmentStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "waitlisted"
  | "withdrawn"
  | "completed"

export interface VolunteerEnrollmentMember {
  id: number
  first_name: string
  last_name: string
  email: string
  phone: string | null
  color?: string | null
  avatar_url?: string | null
}

export interface VolunteerEnrollmentAttributes {
  volunteer_opportunity_id: number
  member_id: number
  status: VolunteerEnrollmentStatus
  status_label: string
  enrolled_at: string
  approved_at: string | null
  approved_by: number | null
  rejected_at: string | null
  rejection_reason: string | null
  withdrawn_at: string | null
  notes: string | null
  opportunity?: { data: VolunteerOpportunityResource } | null
  member?: { data: VolunteerEnrollmentMember } | null
  created_at: string
  updated_at: string
}

export type VolunteerEnrollmentResource = ApiResource<VolunteerEnrollmentAttributes>
export type VolunteerEnrollmentsCollection = ApiCollection<VolunteerEnrollmentAttributes>

/** Respuesta de Laravel para get/create/update/approve/reject/withdraw: { data } */
export interface VolunteerEnrollmentResponse {
  data: VolunteerEnrollmentResource
}

export interface VolunteerEnrollmentCreateData {
  volunteer_opportunity_id: number
  member_id: number
  notes?: string
}

export interface VolunteerEnrollmentUpdateData {
  id: number | string
  notes?: string
}

export interface VolunteerEnrollmentFilters {
  page?: number
  per_page?: number
  volunteer_opportunity_id?: number | string
  member_id?: number
  status?: VolunteerEnrollmentStatus
  [key: string]: unknown
}
