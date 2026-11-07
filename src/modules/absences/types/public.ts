import type { AbsenceCategory, AbsenceStatus, AbsenceType } from "./constants"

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

