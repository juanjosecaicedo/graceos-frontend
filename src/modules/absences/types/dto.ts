import type { AbsenceCategory, AbsenceStatus, AbsenceType } from "./constants"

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

export interface BatchAbsencesResponse {
  message: string
  count: number
  approved_count?: number
  rejected_count?: number
}

