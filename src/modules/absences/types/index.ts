import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api"

export type AbsenceCategory = "vacation" | "illness" | "other"

export type AbsenceType =
  // Vacation
  | "vacation"
  // Illness
  | "medical_disability"
  | "medical_appointment"
  | "care_leave"
  // Other
  | "paternity_leave"
  | "maternity_leave"
  | "family_illness"
  | "bereavement"
  | "unpaid_leave"
  | "personal"

export type AbsenceStatus = "requested" | "approved" | "rejected" | "cancelled"

export const ABSENCE_CATEGORY_LABELS: Record<AbsenceCategory, string> = {
  vacation: "absences.categories.vacation",
  illness: "absences.categories.illness",
  other: "absences.categories.other",
}

export const ABSENCE_TYPE_LABELS: Record<AbsenceType, string> = {
  vacation: "absences.types.vacation",
  medical_disability: "absences.types.medical_disability",
  medical_appointment: "absences.types.medical_appointment",
  care_leave: "absences.types.care_leave",
  paternity_leave: "absences.types.paternity_leave",
  maternity_leave: "absences.types.maternity_leave",
  family_illness: "absences.types.family_illness",
  bereavement: "absences.types.bereavement",
  unpaid_leave: "absences.types.unpaid_leave",
  personal: "absences.types.personal",
}

export const ABSENCE_STATUS_LABELS: Record<AbsenceStatus, string> = {
  requested: "absences.statuses.requested",
  approved: "absences.statuses.approved",
  rejected: "absences.statuses.rejected",
  cancelled: "absences.statuses.cancelled",
}

export const CATEGORY_TYPES: Record<AbsenceCategory, AbsenceType[]> = {
  vacation: ["vacation"],
  illness: ["medical_disability", "medical_appointment", "care_leave"],
  other: [
    "paternity_leave",
    "maternity_leave",
    "family_illness",
    "bereavement",
    "unpaid_leave",
    "personal",
  ],
}

export interface AbsentablePersonRef {
  data: {
    id: number
    position?: string | null
    pastoral_role?: string | null
    employee_code?: string | null
    hire_date?: string | null
    status?: string
    member?: {
      data: {
        id: number
        first_name: string
        last_name: string
        full_name?: string
        email: string | null
        phone: string | null
        color?: string
      }
    } | null
  }
}

export interface ApproverRef {
  data: {
    id: number
    name: string
    email: string
  }
}

export interface BatchApproveAbsencesData {
  ids: (number | string)[]
}

export interface BatchRejectAbsencesData {
  ids: (number | string)[]
  rejection_reason: string
}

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
  church?: {
    data: {
      id?: number
      name: string
    }
  } | null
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

export interface CreateAbsenceData {
  church_id: number
  absentable_type: "employee" | "pastor" | string
  absentable_id: number
  category: AbsenceCategory
  type: AbsenceType
  status?: AbsenceStatus
  start_date: string
  end_date: string
  days_count?: number
  is_paid?: boolean
  reason?: string
  entity_name?: string
  notes?: string
  certificate?: File | null
}

export interface UpdateAbsenceData extends Partial<CreateAbsenceData> {
  id?: string | number
}

export interface RejectAbsenceData {
  rejection_reason: string
}

export interface PublicCreateAbsenceData {
  member_id?: string | number
  document_number?: string
  absentable_type?: "employee" | "pastor" | "member" | string
  category: AbsenceCategory
  type: AbsenceType
  start_date: string
  end_date: string
  days_count?: number
  is_paid?: boolean
  reason?: string
  entity_name?: string
  notes?: string
  certificate?: File | null
}

export interface PublicAbsenceFilters {
  member_id?: string | number
  document_number?: string
  page?: number
  per_page?: number
  category?: AbsenceCategory | string
  status?: AbsenceStatus | string
  [key: string]: unknown
}

export interface PublicAbsenceCategoryOption {
  value: AbsenceCategory
  label: string
}

export interface PublicAbsenceTypeOption {
  value: AbsenceType
  label: string
  category: AbsenceCategory
}

