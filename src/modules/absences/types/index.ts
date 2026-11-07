import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api"
import type { AbsenceCategory, AbsenceStatus, AbsenceType } from "./constants"
import type { AbsentablePersonRef, ApproverRef } from "./public"

export * from "./constants"
export * from "./public"
export * from "./dto"

export interface AbsenceAttributes {
  church_id: number
  absentable_type: string
  absentable_id: number
  person_name?: string | null
  person_color?: string | null
  person_role?: string | null
  person_email?: string | null
  person_avatar?: string | null
  user_id: number | null
  category: AbsenceCategory
  category_label?: string
  type: AbsenceType
  type_label?: string
  status: AbsenceStatus
  status_label?: string
  date?: string
  start_date: string
  end_date: string
  days_count: number
  batch_id?: string | null
  is_paid: boolean
  reason: string | null
  rejection_reason: string | null
  approved_by: number | null
  approved_at: string | null
  certificate_path: string | null
  certificate_name: string | null
  certificate_url: string | null
  entity_name: string | null
  notes: string | null
  created_at: string
  updated_at: string
  absentable?: AbsentablePersonRef | null
  approver?: ApproverRef | null
  church?: { data: { id?: number; name: string } } | null
}

export interface AbsencesMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export type AbsenceResource = ApiResource<AbsenceAttributes>
export type AbsencesCollection = ApiCollection<AbsenceAttributes, AbsencesMeta>

export interface AbsenceFilters extends BaseFilters {
  church_id?: number
  absentable_type?: string
  absentable_id?: number | string
  category?: AbsenceCategory | string
  type?: AbsenceType | string
  status?: AbsenceStatus | string
  from_date?: string
  to_date?: string
  search?: string
  sort_by?: string
  sort_order?: "asc" | "desc"
}

export interface VacationBalance {
  days_per_year: number
  start_date: string | null
  months_worked: number
  entitled_days: number
  used_days: number
  pending_days: number
  remaining_days: number
}

export interface AbsenceStatistics {
  on_vacation_today: number
  ill_today: number
  other_leave_today: number
  pending_requests: number
}

export interface AbsenceSettings {
  vacation_days_per_year: number
  require_admin_approval: boolean
  min_advance_days_notice: number
  bereavement_days: number
  paternity_days: number
  maternity_days: number
  max_unpaid_days: number
}
